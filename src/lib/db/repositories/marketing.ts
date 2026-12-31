import { queryDb, withTransaction } from '@/lib/db/client';
import { buildSafeSet, bumpTenantVersion, newId } from '@/lib/db/shared';
import type { MobilePromoConfig, PromoBanner } from '@/lib/types';

const BANNER_SELECT_COLS = `
  id, tenant_id as "tenantId", title, image_url as "imageUrl",
  orientation, is_active as "isActive", sort_order as "sortOrder"`;

const MOBILE_PROMO_SELECT_COLS = `
  id, tenant_id as "tenantId", popup_enabled as "popupEnabled",
  popup_title as "popupTitle", popup_description as "popupDescription",
  popup_image_url as "popupImageUrl", popup_button_text as "popupButtonText"`;

// ─── Promo Banners ───────────────────────────────────────────────────────────

export async function getBannersByTenant(tenantId: string): Promise<PromoBanner[]> {
  return queryDb<PromoBanner>(
    `SELECT ${BANNER_SELECT_COLS} FROM promo_banners WHERE tenant_id = $1 ORDER BY sort_order ASC`,
    [tenantId],
  );
}

export async function getBannerById(id: string): Promise<PromoBanner | null> {
  const rows = await queryDb<PromoBanner>(
    `SELECT ${BANNER_SELECT_COLS} FROM promo_banners WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function createBannerAtomic(
  data: Omit<PromoBanner, 'id'>,
): Promise<{ banner?: PromoBanner; error?: string; status?: number }> {
  const result = await withTransaction(async (client) => {
    const tRows = await client.query<{ max_banners: number }>(
      `SELECT max_banners FROM tenants WHERE id = $1 FOR UPDATE`,
      [data.tenantId],
    );
    const tenant = tRows.rows[0];
    if (!tenant) return { error: 'Negocio no encontrado', status: 404 };

    const cRows = await client.query<{ count: number }>(
      `SELECT COUNT(*)::int AS count FROM promo_banners WHERE tenant_id = $1`,
      [data.tenantId],
    );
    if (cRows.rows[0].count >= tenant.max_banners) {
      return {
        error: `Límite de ${tenant.max_banners} banner(s) alcanzado.`,
        status: 403,
      };
    }

    const id = newId('bnr');
    const inserted = await client.query<PromoBanner>(
      `INSERT INTO promo_banners (id, tenant_id, title, image_url, orientation, is_active, sort_order)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING ${BANNER_SELECT_COLS}`,
      [
        id,
        data.tenantId,
        data.title ?? null,
        data.imageUrl,
        data.orientation,
        data.isActive,
        data.sortOrder,
      ],
    );
    return { banner: inserted.rows[0] };
  });

  if (result.banner) await bumpTenantVersion(data.tenantId);
  return result;
}

const BANNER_COL_MAP: Record<string, string> = {
  title: 'title',
  imageUrl: 'image_url',
  orientation: 'orientation',
  isActive: 'is_active',
  sortOrder: 'sort_order',
};

export async function updateBanner(
  id: string,
  fields: Partial<PromoBanner>,
): Promise<PromoBanner | null> {
  const { setClauses, values, nextIndex } = buildSafeSet(
    fields as Record<string, unknown>,
    BANNER_COL_MAP,
  );
  if (setClauses.length === 0) return getBannerById(id);
  values.push(id);
  const rows = await queryDb<PromoBanner>(
    `UPDATE promo_banners SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${BANNER_SELECT_COLS}`,
    values,
  );
  const updated = rows[0] ?? null;
  if (updated) await bumpTenantVersion(updated.tenantId);
  return updated;
}

export async function deleteBanner(id: string): Promise<PromoBanner | null> {
  const rows = await queryDb<PromoBanner>(
    `DELETE FROM promo_banners WHERE id = $1 RETURNING ${BANNER_SELECT_COLS}`,
    [id],
  );
  const deleted = rows[0] ?? null;
  if (deleted) await bumpTenantVersion(deleted.tenantId);
  return deleted;
}

// ─── Mobile Promo Config ─────────────────────────────────────────────────────

export async function getMobilePromo(tenantId: string): Promise<MobilePromoConfig | null> {
  const rows = await queryDb<MobilePromoConfig>(
    `SELECT ${MOBILE_PROMO_SELECT_COLS} FROM mobile_promo_configs WHERE tenant_id = $1`,
    [tenantId],
  );
  return rows[0] ?? null;
}

export async function upsertMobilePromo(
  tenantId: string,
  fields: Partial<MobilePromoConfig>,
): Promise<MobilePromoConfig> {
  const id = newId('mpr');
  const existing = await getMobilePromo(tenantId);

  const popupEnabled = fields.popupEnabled ?? existing?.popupEnabled ?? false;
  const popupTitle = fields.popupTitle ?? existing?.popupTitle ?? '';
  const popupDescription = fields.popupDescription ?? existing?.popupDescription ?? '';
  const popupImageUrl =
    fields.popupImageUrl !== undefined ? fields.popupImageUrl : (existing?.popupImageUrl ?? null);
  const popupButtonText = fields.popupButtonText ?? existing?.popupButtonText ?? 'Ver Catálogo';

  const rows = await queryDb<MobilePromoConfig>(
    `INSERT INTO mobile_promo_configs (
      id, tenant_id, popup_enabled, popup_title, popup_description, popup_image_url, popup_button_text
    ) VALUES ($1,$2,$3,$4,$5,$6,$7)
    ON CONFLICT (tenant_id) DO UPDATE SET
      popup_enabled = EXCLUDED.popup_enabled,
      popup_title = EXCLUDED.popup_title,
      popup_description = EXCLUDED.popup_description,
      popup_image_url = EXCLUDED.popup_image_url,
      popup_button_text = EXCLUDED.popup_button_text
    RETURNING ${MOBILE_PROMO_SELECT_COLS}`,
    [id, tenantId, popupEnabled, popupTitle, popupDescription, popupImageUrl, popupButtonText],
  );

  await bumpTenantVersion(tenantId);
  return rows[0];
}
