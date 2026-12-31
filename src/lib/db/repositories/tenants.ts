import crypto from 'crypto';
import { queryDb, withTransaction } from '@/lib/db/client';
import { buildSafeSet, bumpTenantVersion, newId } from '@/lib/db/shared';
import { hashPin, verifyPinHash } from '@/lib/auth';
import { checkTenantLicense } from '@/lib/license';
import type { PublicTenant, Screen, Tenant } from '@/lib/types';

export const TENANT_SELECT_COLS = `
  id, license_key as "licenseKey", slug, business_name as "businessName",
  logo_url as "logoUrl", owner_email as "ownerEmail", phone, currency,
  license_status as "licenseStatus", trial_ends_at as "trialEndsAt",
  license_expires_at as "licenseExpiresAt", max_screens as "maxScreens",
  max_banners as "maxBanners", is_premium_enabled as "isPremiumEnabled",
  total_qr_scans as "totalQrScans",
  COALESCE(content_version, 1)::int as "contentVersion",
  pause_note as "pauseNote",
  created_at as "createdAt"`;

export function toPublicTenant(tenant: Tenant): PublicTenant {
  const lic = checkTenantLicense(tenant);
  return {
    id: tenant.id,
    slug: tenant.slug,
    businessName: tenant.businessName,
    logoUrl: tenant.logoUrl ?? null,
    phone: tenant.phone ?? null,
    currency: tenant.currency ?? 'MXN',
    licenseStatus: tenant.licenseStatus,
    trialEndsAt: tenant.trialEndsAt,
    licenseExpiresAt: tenant.licenseExpiresAt ?? null,
    contentVersion: Number(tenant.contentVersion ?? 1),
    isLicenseExpired: lic.isExpired,
  };
}

export async function getAllTenants(): Promise<Tenant[]> {
  return queryDb<Tenant>(
    `SELECT
       t.id, t.license_key as "licenseKey", t.slug, t.business_name as "businessName",
       t.logo_url as "logoUrl", t.owner_email as "ownerEmail", t.phone, t.currency,
       t.license_status as "licenseStatus", t.trial_ends_at as "trialEndsAt",
       t.license_expires_at as "licenseExpiresAt", t.max_screens as "maxScreens",
       t.max_banners as "maxBanners", t.is_premium_enabled as "isPremiumEnabled",
       t.total_qr_scans as "totalQrScans",
       COALESCE(t.content_version, 1)::int as "contentVersion",
       t.pause_note as "pauseNote",
       t.created_at as "createdAt",
       (SELECT COUNT(*)::int FROM screens s WHERE s.tenant_id = t.id AND s.is_paired = true) as "pairedScreensCount",
       (SELECT COUNT(*)::int FROM screens s WHERE s.tenant_id = t.id) as "totalScreensCount",
       (SELECT COUNT(*)::int FROM promo_banners b WHERE b.tenant_id = t.id) as "bannersCount",
       (SELECT COUNT(*)::int FROM products p WHERE p.tenant_id = t.id) as "productsCount"
     FROM tenants t
     ORDER BY t.created_at DESC`,
  );
}

export async function getTenantBySlug(slug: string): Promise<Tenant | null> {
  const rows = await queryDb<Tenant>(
    `SELECT ${TENANT_SELECT_COLS} FROM tenants WHERE slug = $1`,
    [slug],
  );
  return rows[0] ?? null;
}

export async function getTenantById(id: string): Promise<Tenant | null> {
  const rows = await queryDb<Tenant>(
    `SELECT ${TENANT_SELECT_COLS} FROM tenants WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}

export async function findTenantsByIdentifier(
  identifier: string,
): Promise<{ slug: string; businessName: string }[]> {
  const cleaned = identifier.trim().toLowerCase();
  if (!cleaned) return [];
  return queryDb<{ slug: string; businessName: string }>(
    `SELECT slug, business_name as "businessName"
     FROM tenants
     WHERE LOWER(slug) = $1 OR LOWER(owner_email) = $1
     ORDER BY created_at DESC
     LIMIT 10`,
    [cleaned],
  );
}

export async function findTenantSlugByIdentifier(
  identifier: string,
): Promise<{ slug: string; businessName: string } | null> {
  const rows = await findTenantsByIdentifier(identifier);
  return rows[0] ?? null;
}

export interface CreateTenantWithDefaultsInput {
  licenseKey: string;
  slug: string;
  businessName: string;
  logoUrl?: string | null;
  ownerEmail: string;
  phone?: string | null;
  currency?: string;
  licenseStatus: Tenant['licenseStatus'];
  trialEndsAt: string;
  licenseExpiresAt?: string | null;
  maxScreens: number;
  maxBanners: number;
  adminPinPlain: string;
  withDemoData?: boolean;
}

export async function createTenantWithDefaults(
  input: CreateTenantWithDefaultsInput,
): Promise<{ tenant: Tenant; firstScreen: Pick<Screen, 'id' | 'screenName' | 'pairingCode'> }> {
  const tenantId = newId('ten');
  const pinHash = hashPin(input.adminPinPlain);

  return withTransaction(async (client) => {
    const tRows = await client.query<Tenant>(
      `INSERT INTO tenants (
        id, license_key, slug, business_name, logo_url, owner_email, phone, currency,
        license_status, trial_ends_at, license_expires_at, max_screens, max_banners,
        is_premium_enabled, admin_pin, content_version
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,true,$14,1)
      RETURNING ${TENANT_SELECT_COLS}`,
      [
        tenantId,
        input.licenseKey,
        input.slug,
        input.businessName,
        input.logoUrl ?? null,
        input.ownerEmail,
        input.phone ?? null,
        input.currency ?? 'MXN',
        input.licenseStatus,
        input.trialEndsAt,
        input.licenseExpiresAt ?? null,
        input.maxScreens,
        input.maxBanners,
        pinHash,
      ],
    );
    const tenant = tRows.rows[0];

    // Crear hasta 3 pantallas base multi-giro (respetando maxScreens si es menor)
    const initialSlots = Math.min(Math.max(1, input.maxScreens), 3);
    const slotNames = ['Principal', 'Recepción / Entrada', 'Zona Secundaria'];
    let firstScreen = { id: '', screenName: '', pairingCode: '' };

    for (let i = 0; i < initialSlots; i++) {
      const screenId = newId('scr');
      const code = `TV-${crypto.randomInt(100000, 1000000)}`;
      const screenName = `Pantalla ${i + 1} - ${slotNames[i]}`;
      await client.query(
        `INSERT INTO screens (
          id, tenant_id, screen_name, pairing_code, is_paired, display_mode, orientation,
          carousel_interval_seconds, qr_enabled, ticker_enabled, ticker_text
        ) VALUES ($1,$2,$3,$4,false,'super','landscape',8,true,true,$5)`,
        [
          screenId,
          tenantId,
          screenName,
          code,
          `¡Bienvenidos a ${input.businessName}! Escanea el código QR para ver nuestro catálogo completo.`,
        ],
      );
      if (i === 0) {
        firstScreen = { id: screenId, screenName, pairingCode: code };
      }
    }

    // Crear categoría inicial para evitar bloqueos al agregar el primer artículo
    const starterCatId = newId('cat');
    await client.query(
      `INSERT INTO categories (id, tenant_id, name, sort_order, is_active)
       VALUES ($1,$2,$3,1,true)`,
      [starterCatId, tenantId, input.withDemoData ? 'Destacados' : 'General'],
    );

    if (input.withDemoData) {
      await client.query(
        `INSERT INTO products (
          id, tenant_id, category_id, name, description, price, original_price,
          badge, image_url, is_available, is_featured, is_monthly_promo, sort_order
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'',true,true,false,1)`,
        [
          newId('prd'),
          tenantId,
          starterCatId,
          'Artículo Destacado',
          'Ejemplo inicial editable desde tu panel de control.',
          149.0,
          189.0,
          'POPULAR',
        ],
      );
    }

    await client.query(
      `INSERT INTO mobile_promo_configs (
        id, tenant_id, popup_enabled, popup_title, popup_description, popup_button_text
      ) VALUES ($1,$2,$3,$4,$5,$6)`,
      [
        newId('mpr'),
        tenantId,
        Boolean(input.withDemoData),
        input.withDemoData ? `¡Bienvenido a ${input.businessName}!` : '',
        input.withDemoData ? 'Explora nuestro catálogo digital y descubre nuestras novedades.' : '',
        'Ver Catálogo',
      ],
    );

    return { tenant, firstScreen };
  });
}

const TENANT_COL_MAP: Record<string, string> = {
  licenseKey: 'license_key',
  slug: 'slug',
  businessName: 'business_name',
  logoUrl: 'logo_url',
  ownerEmail: 'owner_email',
  phone: 'phone',
  currency: 'currency',
  licenseStatus: 'license_status',
  trialEndsAt: 'trial_ends_at',
  licenseExpiresAt: 'license_expires_at',
  maxScreens: 'max_screens',
  maxBanners: 'max_banners',
  isPremiumEnabled: 'is_premium_enabled',
  pauseNote: 'pause_note',
  adminPin: 'admin_pin',
};

export async function updateTenant(
  id: string,
  fields: Partial<Tenant>,
): Promise<Tenant | null> {
  const prepared: Record<string, unknown> = { ...fields };
  if (typeof prepared.adminPin === 'string' && prepared.adminPin.length > 0) {
    prepared.adminPin = hashPin(prepared.adminPin);
  }
  const { setClauses, values, nextIndex } = buildSafeSet(prepared, TENANT_COL_MAP);
  if (setClauses.length === 0) return getTenantById(id);

  values.push(id);
  const rows = await queryDb<Tenant>(
    `UPDATE tenants
     SET ${setClauses.join(', ')}, content_version = COALESCE(content_version, 1) + 1
     WHERE id = $${nextIndex}
     RETURNING ${TENANT_SELECT_COLS}`,
    values,
  );
  const updated = rows[0] ?? null;
  if (updated) {
    // Emitir notificación Realtime/cache sin esperar segundo UPDATE
    const { notifyTenantContentChanged } = await import('@/lib/realtime');
    await notifyTenantContentChanged(updated.slug, Number(updated.contentVersion ?? 1));
  }
  return updated;
}

export async function deleteTenant(id: string): Promise<void> {
  await withTransaction(async (client) => {
    await client.query('DELETE FROM tenants WHERE id = $1', [id]);
  });
}

/**
 * Verifica el PIN de acceso del administrador (soporta hash scrypt y migración
 * transparente de PINs legacy en texto plano al iniciar sesión).
 */
export async function verifyAdminPin(
  slug: string,
  pin: string,
): Promise<{ tenantId: string } | null> {
  const rows = await queryDb<{ id: string; adminPin: string }>(
    `SELECT id, admin_pin as "adminPin" FROM tenants WHERE slug = $1`,
    [slug],
  );
  const tenant = rows[0];
  if (!tenant) return null;

  const { valid, needsUpgrade } = verifyPinHash(pin, tenant.adminPin);
  if (!valid) return null;

  if (needsUpgrade) {
    queryDb('UPDATE tenants SET admin_pin = $1 WHERE id = $2', [hashPin(pin), tenant.id]).catch(
      () => {},
    );
  }

  return { tenantId: tenant.id };
}

export { bumpTenantVersion };
