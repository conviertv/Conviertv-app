import crypto from 'crypto';
import { queryDb, withTransaction } from '@/lib/db/client';
import { buildSafeSet, bumpTenantVersion, newId } from '@/lib/db/shared';
import { checkTenantLicense } from '@/lib/license';
import type { FusionLayout, PublicScreen, Screen } from '@/lib/types';

export const SCREEN_SELECT_COLS = `
  id, tenant_id as "tenantId", screen_name as "screenName",
  pairing_code as "pairingCode", is_paired as "isPaired",
  paired_at as "pairedAt", device_label as "deviceLabel",
  display_mode as "displayMode",
  orientation, carousel_interval_seconds as "carouselIntervalSeconds",
  live_video_url as "liveVideoUrl", loop_video_url as "loopVideoUrl",
  live_pip_interval_minutes as "livePipIntervalMinutes",
  live_pip_duration_seconds as "livePipDurationSeconds",
  qr_enabled as "qrEnabled", ticker_enabled as "tickerEnabled",
  ticker_text as "tickerText", last_ping_at as "lastPingAt",
  fusion_group_id as "fusionGroupId", fusion_role as "fusionRole",
  fusion_layout as "fusionLayout", assigned_category_id as "assignedCategoryId"`;

/** Elimina `pairingCode` para payloads públicos (`/api/tv/sync`). */
export function toPublicScreen(screen: Screen): PublicScreen {
  const { pairingCode: _ignored, ...pub } = screen;
  void _ignored;
  return pub;
}

export async function getScreensByTenant(tenantId: string): Promise<Screen[]> {
  const rows = await queryDb<Screen>(
    `SELECT ${SCREEN_SELECT_COLS} FROM screens WHERE tenant_id = $1 ORDER BY screen_name ASC, id ASC`,
    [tenantId],
  );
  return rows.sort((a, b) =>
    a.screenName.localeCompare(b.screenName, 'es', { numeric: true, sensitivity: 'base' }),
  );
}

export async function getScreenById(id: string): Promise<Screen | null> {
  const rows = await queryDb<Screen>(
    `SELECT ${SCREEN_SELECT_COLS} FROM screens WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

/**
 * Crea una nueva pantalla validando atómicamente el límite `max_screens` del plan.
 */
export async function createScreenAtomic(data: {
  tenantId: string;
  screenName: string;
  displayMode: Screen['displayMode'];
  orientation: Screen['orientation'];
  carouselIntervalSeconds: number;
  liveVideoUrl?: string | null;
  loopVideoUrl?: string | null;
  qrEnabled: boolean;
  tickerEnabled: boolean;
  tickerText: string;
  assignedCategoryId?: string | null;
}): Promise<{ screen?: Screen; error?: string; status?: number }> {
  const result = await withTransaction(async (client) => {
    const tRows = await client.query<{ max_screens: number }>(
      `SELECT max_screens FROM tenants WHERE id = $1 FOR UPDATE`,
      [data.tenantId],
    );
    const tenant = tRows.rows[0];
    if (!tenant) return { error: 'Negocio no encontrado', status: 404 };

    const countRows = await client.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM screens WHERE tenant_id = $1`,
      [data.tenantId],
    );
    if (countRows.rows[0].count >= tenant.max_screens) {
      return {
        error: `Límite de ${tenant.max_screens} pantalla(s) alcanzado. Amplía tu plan para agregar más TVs.`,
        status: 403,
      };
    }

    const id = newId('scr');
    const pairingCode = `TV-${crypto.randomInt(100000, 1000000)}`;
    const inserted = await client.query<Screen>(
      `INSERT INTO screens (
        id, tenant_id, screen_name, pairing_code, is_paired, display_mode, orientation,
        carousel_interval_seconds, live_video_url, loop_video_url,
        qr_enabled, ticker_enabled, ticker_text, assigned_category_id
      ) VALUES ($1,$2,$3,$4,false,$5,$6,$7,$8,$9,$10,$11,$12,$13)
      RETURNING ${SCREEN_SELECT_COLS}`,
      [
        id,
        data.tenantId,
        data.screenName,
        pairingCode,
        data.displayMode,
        data.orientation,
        data.carouselIntervalSeconds,
        data.liveVideoUrl ?? null,
        data.loopVideoUrl ?? null,
        data.qrEnabled,
        data.tickerEnabled,
        data.tickerText,
        data.assignedCategoryId ?? null,
      ],
    );

    return { screen: inserted.rows[0] };
  });

  if (result.screen) {
    await bumpTenantVersion(data.tenantId);
  }
  return result;
}

// Excluye explícitamente tenantId, pairingCode, isPaired, pairedAt y fusion* de PATCH directo
const SCREEN_COL_MAP: Record<string, string> = {
  screenName: 'screen_name',
  displayMode: 'display_mode',
  orientation: 'orientation',
  carouselIntervalSeconds: 'carousel_interval_seconds',
  liveVideoUrl: 'live_video_url',
  loopVideoUrl: 'loop_video_url',
  qrEnabled: 'qr_enabled',
  tickerEnabled: 'ticker_enabled',
  tickerText: 'ticker_text',
  assignedCategoryId: 'assigned_category_id',
};

export async function updateScreen(
  id: string,
  fields: Partial<Screen>,
): Promise<Screen | null> {
  const { setClauses, values, nextIndex } = buildSafeSet(
    fields as Record<string, unknown>,
    SCREEN_COL_MAP,
  );
  if (setClauses.length === 0) return getScreenById(id);
  values.push(id);
  const rows = await queryDb<Screen>(
    `UPDATE screens SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${SCREEN_SELECT_COLS}`,
    values,
  );
  const updated = rows[0] ?? null;
  if (updated) {
    await bumpTenantVersion(updated.tenantId);
  }
  return updated;
}

export async function deleteScreen(id: string): Promise<Screen | null> {
  const rows = await queryDb<Screen>(
    `DELETE FROM screens WHERE id = $1 RETURNING ${SCREEN_SELECT_COLS}`,
    [id],
  );
  const deleted = rows[0] ?? null;
  if (deleted) {
    await bumpTenantVersion(deleted.tenantId);
  }
  return deleted;
}

/**
 * Activa una TV físicamente usando su código secreto, con bloqueo transaccional `FOR UPDATE`
 * que verifica licencia activa y límite `max_screens`.
 */
export async function activateScreenByCodeAtomic(
  pairingCode: string,
  slug: string,
): Promise<{ screen?: PublicScreen; error?: string; status?: number }> {
  const code = pairingCode.toUpperCase().trim();

  const res = await withTransaction(async (client) => {
    const tRows = await client.query<{
      id: string;
      max_screens: number;
      license_status: string;
      trial_ends_at: string;
      license_expires_at: string | null;
    }>(
      `SELECT id, max_screens, license_status, trial_ends_at, license_expires_at
       FROM tenants WHERE slug = $1 FOR UPDATE`,
      [slug],
    );
    const tenant = tRows.rows[0];
    if (!tenant) {
      return { error: 'Código inválido. Verifica que el código y el enlace sean correctos.', status: 404 };
    }

    const lic = checkTenantLicense({
      licenseStatus: tenant.license_status,
      trialEndsAt: tenant.trial_ends_at,
      licenseExpiresAt: tenant.license_expires_at,
    });
    if (lic.isExpired || lic.isPaused) {
      return {
        error: lic.isPaused
          ? 'La suscripción de esta cuenta está pausada.'
          : 'La licencia de esta cuenta ha expirado.',
        status: 403,
      };
    }

    const sRows = await client.query<Screen>(
      `SELECT ${SCREEN_SELECT_COLS} FROM screens WHERE tenant_id = $1 AND pairing_code = $2 FOR UPDATE`,
      [tenant.id, code],
    );
    const screen = sRows.rows[0];
    if (!screen) {
      return { error: 'Código inválido. Verifica que el código y la cuenta sean correctos.', status: 404 };
    }
    if (screen.isPaired) {
      return {
        error: 'Esta pantalla ya está en uso en otro dispositivo. Desemparéjala primero desde el panel.',
        status: 409,
      };
    }

    const pairedCountRes = await client.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM screens WHERE tenant_id = $1 AND is_paired = true`,
      [tenant.id],
    );
    if (pairedCountRes.rows[0].count >= tenant.max_screens) {
      return {
        error: `Límite de ${tenant.max_screens} pantalla(s) activas alcanzado. Contacta soporte para ampliar tu plan.`,
        status: 403,
      };
    }

    const updated = await client.query<Screen>(
      `UPDATE screens
       SET is_paired = true, paired_at = NOW(), device_label = screen_name, last_ping_at = NOW()
       WHERE id = $1
       RETURNING ${SCREEN_SELECT_COLS}`,
      [screen.id],
    );

    return { tenantId: tenant.id, screen: toPublicScreen(updated.rows[0]) };
  });

  if (res.tenantId) {
    await bumpTenantVersion(res.tenantId);
  }
  return { screen: res.screen, error: res.error, status: res.status };
}

export async function unpairScreen(screenId: string): Promise<Screen | null> {
  const rows = await queryDb<Screen>(
    `UPDATE screens SET is_paired = false, paired_at = NULL, device_label = NULL
     WHERE id = $1 RETURNING ${SCREEN_SELECT_COLS}`,
    [screenId],
  );
  const updated = rows[0] ?? null;
  if (updated) {
    await bumpTenantVersion(updated.tenantId);
  }
  return updated;
}

/** Fusiona 2, 3 o 4 pantallas en un videowall de forma transaccional. */
export async function fuseScreens(
  tenantId: string,
  screenIds: string[],
  layout: FusionLayout = 'complementary',
): Promise<Screen[]> {
  const groupId = newId('grp');
  const count = screenIds.length;

  await withTransaction(async (client) => {
    for (let i = 0; i < count; i++) {
      const sId = screenIds[i];
      let role = 'independent';
      if (count === 2) {
        role = i === 0 ? 'duo_left' : 'duo_right';
      } else if (count === 3) {
        role = i === 0 ? 'trio_left' : i === 1 ? 'trio_center' : 'trio_right';
      } else if (count === 4) {
        const quadRoles = ['quad_left', 'quad_center_left', 'quad_center_right', 'quad_right'];
        role = quadRoles[i] ?? 'independent';
      }
      await client.query(
        `UPDATE screens
         SET fusion_group_id = $1, fusion_role = $2, fusion_layout = $3
         WHERE id = $4 AND tenant_id = $5`,
        [groupId, role, layout, sId, tenantId],
      );
    }
  });

  await bumpTenantVersion(tenantId);
  return getScreensByTenant(tenantId);
}

export async function dissolveFusion(
  tenantId: string,
  fusionGroupId: string,
): Promise<Screen[]> {
  await queryDb(
    `UPDATE screens
     SET fusion_group_id = NULL, fusion_role = 'independent'
     WHERE fusion_group_id = $1 AND tenant_id = $2`,
    [fusionGroupId, tenantId],
  );
  await bumpTenantVersion(tenantId);
  return getScreensByTenant(tenantId);
}

/**
 * Actualiza `last_ping_at` con throttle de 3 minutos para evitar millones de escrituras
 * redundantes en Supabase Nano/Micro.
 */
export async function touchScreenPingThrottled(
  screenId: string,
  tenantId: string,
): Promise<void> {
  await queryDb(
    `UPDATE screens
     SET last_ping_at = NOW()
     WHERE id = $1 AND tenant_id = $2
       AND (last_ping_at IS NULL OR last_ping_at < NOW() - INTERVAL '3 minutes')`,
    [screenId, tenantId],
  );
}
