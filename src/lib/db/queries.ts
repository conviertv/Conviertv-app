import { queryDb } from '@/lib/db/client';
import {
  Tenant, Screen, Category, Product, PromoBanner, MobilePromoConfig,
} from '@/lib/types';

// ─── Helpers ────────────────────────────────────────────────────────────────

function newId(): string {
  return 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
}

// Lista pura de columnas con alias camelCase (SIN "FROM tabla" ni admin_pin: ver TENANT_SELECT_COLS_PIN)
const TENANT_SELECT_COLS = `
  id, license_key as "licenseKey", slug, business_name as "businessName",
  logo_url as "logoUrl", owner_email as "ownerEmail", phone, currency,
  license_status as "licenseStatus", trial_ends_at as "trialEndsAt",
  license_expires_at as "licenseExpiresAt", max_screens as "maxScreens",
  max_banners as "maxBanners", is_premium_enabled as "isPremiumEnabled",
  total_qr_scans as "totalQrScans", created_at as "createdAt"`;

// Solo para superadmin o el dueño autenticado del negocio
const TENANT_SELECT_COLS_PIN = `${TENANT_SELECT_COLS}, COALESCE(admin_pin, '000000') as "adminPin"`;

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

const CATEGORY_SELECT_COLS = `
  id, tenant_id as "tenantId", name, sort_order as "sortOrder",
  time_start as "timeStart", time_end as "timeEnd", is_active as "isActive"`;

const PRODUCT_SELECT_COLS = `
  id, tenant_id as "tenantId", category_id as "categoryId",
  name, description, price::float as price, original_price::float as "originalPrice",
  badge, image_url as "imageUrl", is_available as "isAvailable",
  is_featured as "isFeatured", is_monthly_promo as "isMonthlyPromo",
  views_count as "viewsCount", sort_order as "sortOrder", updated_at as "updatedAt"`;

const BANNER_SELECT_COLS = `
  id, tenant_id as "tenantId", title, image_url as "imageUrl",
  orientation, is_active as "isActive", sort_order as "sortOrder"`;

const MOBILE_PROMO_SELECT_COLS = `
  id, tenant_id as "tenantId", popup_enabled as "popupEnabled",
  popup_title as "popupTitle", popup_description as "popupDescription",
  popup_image_url as "popupImageUrl", popup_button_text as "popupButtonText"`;

// Builds SET clause for dynamic PATCH queries
function buildSet(
  fields: Record<string, unknown>,
  colMap: Record<string, string>,
): { setClauses: string[]; values: unknown[]; nextIndex: number } {
  const setClauses: string[] = [];
  const values: unknown[] = [];
  let idx = 1;
  for (const [camel, snake] of Object.entries(colMap)) {
    if (camel in fields) {
      setClauses.push(`${snake} = $${idx++}`);
      values.push(fields[camel]);
    }
  }
  return { setClauses, values, nextIndex: idx };
}

// ─── Tenants ─────────────────────────────────────────────────────────────────

export async function getAllTenants(): Promise<Tenant[]> {
  return queryDb<Tenant>(`SELECT ${TENANT_SELECT_COLS_PIN} FROM tenants`);
}

export async function getTenantBySlug(slug: string, withPin = false): Promise<Tenant | null> {
  const rows = await queryDb<Tenant>(`SELECT ${withPin ? TENANT_SELECT_COLS_PIN : TENANT_SELECT_COLS} FROM tenants WHERE slug = $1`, [slug]);
  return rows[0] ?? null;
}

export async function getTenantById(id: string, withPin = false): Promise<Tenant | null> {
  const rows = await queryDb<Tenant>(`SELECT ${withPin ? TENANT_SELECT_COLS_PIN : TENANT_SELECT_COLS} FROM tenants WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function createTenant(
  data: Omit<Tenant, 'id' | 'createdAt' | 'totalQrScans'>,
): Promise<Tenant> {
  const id = newId();
  const rows = await queryDb<Tenant>(
    `INSERT INTO tenants (
      id, license_key, slug, business_name, logo_url, owner_email, phone, currency,
      license_status, trial_ends_at, license_expires_at, max_screens, max_banners,
      is_premium_enabled, admin_pin
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
    RETURNING ${TENANT_SELECT_COLS}`,
    [
      id, data.licenseKey, data.slug, data.businessName, data.logoUrl ?? null,
      data.ownerEmail, data.phone ?? null, data.currency ?? null,
      data.licenseStatus, data.trialEndsAt, data.licenseExpiresAt ?? null,
      data.maxScreens, data.maxBanners, data.isPremiumEnabled,
      data.adminPin ?? '000000',
    ],
  );
  return { ...rows[0], adminPin: data.adminPin };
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
  totalQrScans: 'total_qr_scans',
  adminPin: 'admin_pin',
};

export async function updateTenant(
  id: string,
  fields: Partial<Tenant>,
): Promise<Tenant | null> {
  const { setClauses, values, nextIndex } = buildSet(fields as Record<string, unknown>, TENANT_COL_MAP);
  if (setClauses.length === 0) return getTenantById(id);
  values.push(id);
  const rows = await queryDb<Tenant>(
    `UPDATE tenants SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${TENANT_SELECT_COLS_PIN}`,
    values,
  );
  return rows[0] ?? null;
}

/**
 * Elimina permanentemente un tenant y todos sus datos asociados (cascada manual).
 * Esta acción es irreversible — usar solo tras confirmación explícita del superadmin.
 */
export async function deleteTenant(id: string): Promise<void> {
  // Eliminar en orden para respetar dependencias y foreign keys
  // Usamos los nombres exactos definidos en schema.sql:
  // qr_scan_events (si existe la tabla), mobile_promo_configs, promo_banners, products, categories, screens, tenants
  try {
    await queryDb('DELETE FROM qr_scan_events WHERE tenant_id = $1', [id]);
  } catch {
    // Si la tabla qr_scan_events no ha sido migrada aún, continuamos sin error
  }
  await queryDb('DELETE FROM mobile_promo_configs WHERE tenant_id = $1', [id]);
  await queryDb('DELETE FROM promo_banners WHERE tenant_id = $1', [id]);
  await queryDb('DELETE FROM products WHERE tenant_id = $1', [id]);
  await queryDb('DELETE FROM categories WHERE tenant_id = $1', [id]);
  await queryDb('DELETE FROM screens WHERE tenant_id = $1', [id]);
  await queryDb('DELETE FROM tenants WHERE id = $1', [id]);
}


// ─── Screens ─────────────────────────────────────────────────────────────────

export async function getScreensByTenant(tenantId: string): Promise<Screen[]> {
  return queryDb<Screen>(`SELECT ${SCREEN_SELECT_COLS} FROM screens WHERE tenant_id = $1 ORDER BY id ASC`, [tenantId]);
}

export async function getScreenById(id: string): Promise<Screen | null> {
  const rows = await queryDb<Screen>(`SELECT ${SCREEN_SELECT_COLS} FROM screens WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function createScreen(
  data: Omit<Screen, 'id' | 'lastPingAt'>,
): Promise<Screen> {
  const id = newId();
  const rows = await queryDb<Screen>(
    `INSERT INTO screens (
      id, tenant_id, screen_name, pairing_code, is_paired, display_mode, orientation,
      carousel_interval_seconds, live_video_url, loop_video_url,
      live_pip_interval_minutes, live_pip_duration_seconds,
      qr_enabled, ticker_enabled, ticker_text,
      fusion_group_id, fusion_role, fusion_layout, assigned_category_id
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
    RETURNING ${SCREEN_SELECT_COLS}`,
    [
      id, data.tenantId, data.screenName, data.pairingCode, data.isPaired,
      data.displayMode, data.orientation, data.carouselIntervalSeconds,
      data.liveVideoUrl ?? null, data.loopVideoUrl ?? null,
      data.livePipIntervalMinutes, data.livePipDurationSeconds,
      data.qrEnabled, data.tickerEnabled, data.tickerText,
      data.fusionGroupId ?? null, data.fusionRole ?? 'independent',
      data.fusionLayout ?? 'complementary', data.assignedCategoryId ?? null,
    ],
  );
  return rows[0];
}

const SCREEN_COL_MAP: Record<string, string> = {
  tenantId: 'tenant_id',
  screenName: 'screen_name',
  pairingCode: 'pairing_code',
  isPaired: 'is_paired',
  pairedAt: 'paired_at',
  deviceLabel: 'device_label',
  displayMode: 'display_mode',
  orientation: 'orientation',
  carouselIntervalSeconds: 'carousel_interval_seconds',
  liveVideoUrl: 'live_video_url',
  loopVideoUrl: 'loop_video_url',
  livePipIntervalMinutes: 'live_pip_interval_minutes',
  livePipDurationSeconds: 'live_pip_duration_seconds',
  qrEnabled: 'qr_enabled',
  tickerEnabled: 'ticker_enabled',
  tickerText: 'ticker_text',
  fusionGroupId: 'fusion_group_id',
  fusionRole: 'fusion_role',
  fusionLayout: 'fusion_layout',
  assignedCategoryId: 'assigned_category_id',
};

export async function updateScreen(
  id: string,
  fields: Partial<Screen>,
): Promise<Screen | null> {
  const { setClauses, values, nextIndex } = buildSet(fields as Record<string, unknown>, SCREEN_COL_MAP);
  if (setClauses.length === 0) return getScreenById(id);
  values.push(id);
  const rows = await queryDb<Screen>(
    `UPDATE screens SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${SCREEN_SELECT_COLS}`,
    values,
  );
  return rows[0] ?? null;
}

export async function fuseScreens(
  tenantId: string,
  screenIds: string[],
  layout: 'panoramic' | 'complementary' | 'category_split' = 'complementary',
): Promise<Screen[]> {
  const groupId = 'group-' + Date.now();
  const count = screenIds.length;
  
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
    await queryDb(
      `UPDATE screens 
       SET fusion_group_id = $1, fusion_role = $2, fusion_layout = $3 
       WHERE id = $4 AND tenant_id = $5`,
      [groupId, role, layout, sId, tenantId]
    );
  }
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
    [fusionGroupId, tenantId]
  );
  return getScreensByTenant(tenantId);
}

export async function deleteScreen(id: string): Promise<void> {
  await queryDb(`DELETE FROM screens WHERE id = $1`, [id]);
}

// Empareja una TV física con un screen usando su pairing_code
export async function pairScreenByCode(
  pairingCode: string,
  tenantId: string,
  deviceLabel?: string,
): Promise<{ screen: Screen | null; error?: string }> {
  // 1. Buscar el screen por código y tenant
  const rows = await queryDb<Screen>(
    `SELECT ${SCREEN_SELECT_COLS} FROM screens WHERE pairing_code = $1 AND tenant_id = $2`,
    [pairingCode, tenantId],
  );
  const screen = rows[0] ?? null;
  if (!screen) return { screen: null, error: 'Código inválido o no pertenece a esta cuenta' };
  if (screen.isPaired) return { screen: null, error: 'Esta pantalla ya está emparejada con otro dispositivo' };

  // 2. Contar pantallas ya emparejadas vs límite
  const tenantRows = await queryDb<{ maxScreens: number; pairedCount: number }>(
    `SELECT t.max_screens as "maxScreens", COUNT(s.id) FILTER (WHERE s.is_paired = true) as "pairedCount"
     FROM tenants t
     LEFT JOIN screens s ON s.tenant_id = t.id
     WHERE t.id = $1
     GROUP BY t.max_screens`,
    [tenantId],
  );
  const { maxScreens, pairedCount } = tenantRows[0] ?? { maxScreens: 0, pairedCount: 0 };
  if (Number(pairedCount) >= maxScreens) {
    return { screen: null, error: `Límite de ${maxScreens} pantallas alcanzado. Contacta soporte para ampliar tu plan.` };
  }

  // 3. Marcar como emparejada
  const updated = await queryDb<Screen>(
    `UPDATE screens SET is_paired = true, paired_at = NOW(), device_label = $2
     WHERE id = $1 RETURNING ${SCREEN_SELECT_COLS}`,
    [screen.id, deviceLabel ?? screen.screenName],
  );
  return { screen: updated[0] ?? null };
}

// Desempareja una TV (libera el slot para volver a usarse)
export async function unpairScreen(screenId: string): Promise<Screen | null> {
  const rows = await queryDb<Screen>(
    `UPDATE screens SET is_paired = false, paired_at = NULL, device_label = NULL
     WHERE id = $1 RETURNING ${SCREEN_SELECT_COLS}`,
    [screenId],
  );
  return rows[0] ?? null;
}

// Verifica PIN del admin de un tenant
export async function verifyAdminPin(slug: string, pin: string): Promise<{ tenantId: string } | null> {
  const rows = await queryDb<{ id: string; adminPin: string }>(
    `SELECT id, admin_pin as "adminPin" FROM tenants WHERE slug = $1`,
    [slug],
  );
  const tenant = rows[0];
  if (!tenant || tenant.adminPin !== pin) return null;
  return { tenantId: tenant.id };
}

// ─── Categories ──────────────────────────────────────────────────────────────

export async function getCategoriesByTenant(tenantId: string): Promise<Category[]> {
  return queryDb<Category>(
    `SELECT ${CATEGORY_SELECT_COLS} FROM categories WHERE tenant_id = $1 ORDER BY sort_order ASC`,
    [tenantId],
  );
}

export async function createCategory(data: Omit<Category, 'id'>): Promise<Category> {
  const id = newId();
  const rows = await queryDb<Category>(
    `INSERT INTO categories (id, tenant_id, name, sort_order, time_start, time_end, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING ${CATEGORY_SELECT_COLS}`,
    [id, data.tenantId, data.name, data.sortOrder, data.timeStart ?? null, data.timeEnd ?? null, data.isActive ?? true],
  );
  return rows[0];
}

const CATEGORY_COL_MAP: Record<string, string> = {
  tenantId: 'tenant_id',
  name: 'name',
  sortOrder: 'sort_order',
  timeStart: 'time_start',
  timeEnd: 'time_end',
  isActive: 'is_active',
};

export async function updateCategory(
  id: string,
  fields: Partial<Category>,
): Promise<Category | null> {
  const { setClauses, values, nextIndex } = buildSet(fields as Record<string, unknown>, CATEGORY_COL_MAP);
  if (setClauses.length === 0) {
    const rows = await queryDb<Category>(`SELECT ${CATEGORY_SELECT_COLS} FROM categories WHERE id = $1`, [id]);
    return rows[0] ?? null;
  }
  values.push(id);
  const rows = await queryDb<Category>(
    `UPDATE categories SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${CATEGORY_SELECT_COLS}`,
    values,
  );
  return rows[0] ?? null;
}

export async function deleteCategory(id: string): Promise<void> {
  await queryDb(`DELETE FROM categories WHERE id = $1`, [id]);
}

// ─── Products ─────────────────────────────────────────────────────────────────

export async function getProductsByTenant(tenantId: string): Promise<Product[]> {
  return queryDb<Product>(
    `SELECT ${PRODUCT_SELECT_COLS} FROM products WHERE tenant_id = $1 ORDER BY sort_order ASC`,
    [tenantId],
  );
}

export async function getProductById(id: string): Promise<Product | null> {
  const rows = await queryDb<Product>(`SELECT ${PRODUCT_SELECT_COLS} FROM products WHERE id = $1`, [id]);
  return rows[0] ?? null;
}

export async function createProduct(
  data: Omit<Product, 'id' | 'updatedAt' | 'viewsCount'>,
): Promise<Product> {
  const id = newId();
  const rows = await queryDb<Product>(
    `INSERT INTO products (
      id, tenant_id, category_id, name, description, price, original_price,
      badge, image_url, is_available, is_featured, is_monthly_promo, sort_order
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
    RETURNING ${PRODUCT_SELECT_COLS}`,
    [
      id, data.tenantId, data.categoryId, data.name, data.description,
      data.price, data.originalPrice ?? null, data.badge ?? null,
      data.imageUrl, data.isAvailable, data.isFeatured, data.isMonthlyPromo,
      data.sortOrder,
    ],
  );
  return rows[0];
}

const PRODUCT_COL_MAP: Record<string, string> = {
  tenantId: 'tenant_id',
  categoryId: 'category_id',
  name: 'name',
  description: 'description',
  price: 'price',
  originalPrice: 'original_price',
  badge: 'badge',
  imageUrl: 'image_url',
  isAvailable: 'is_available',
  isFeatured: 'is_featured',
  isMonthlyPromo: 'is_monthly_promo',
  viewsCount: 'views_count',
  sortOrder: 'sort_order',
  updatedAt: 'updated_at',
};

export async function updateProduct(
  id: string,
  fields: Partial<Product>,
): Promise<Product | null> {
  const { setClauses, values, nextIndex } = buildSet(fields as Record<string, unknown>, PRODUCT_COL_MAP);
  if (setClauses.length === 0) return getProductById(id);
  values.push(id);
  const rows = await queryDb<Product>(
    `UPDATE products SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${PRODUCT_SELECT_COLS}`,
    values,
  );
  return rows[0] ?? null;
}

export async function deleteProduct(id: string): Promise<void> {
  await queryDb(`DELETE FROM products WHERE id = $1`, [id]);
}

export async function incrementProductViews(id: string): Promise<void> {
  await queryDb(
    `UPDATE products SET views_count = views_count + 1 WHERE id = $1`,
    [id],
  );
}

// ─── Banners ─────────────────────────────────────────────────────────────────

export async function getBannersByTenant(tenantId: string): Promise<PromoBanner[]> {
  return queryDb<PromoBanner>(
    `SELECT ${BANNER_SELECT_COLS} FROM promo_banners WHERE tenant_id = $1 ORDER BY sort_order ASC`,
    [tenantId],
  );
}

export async function createBanner(data: Omit<PromoBanner, 'id'>): Promise<PromoBanner> {
  const id = newId();
  const rows = await queryDb<PromoBanner>(
    `INSERT INTO promo_banners (id, tenant_id, title, image_url, orientation, is_active, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING ${BANNER_SELECT_COLS}`,
    [id, data.tenantId, data.title ?? null, data.imageUrl, data.orientation, data.isActive, data.sortOrder],
  );
  return rows[0];
}

const BANNER_COL_MAP: Record<string, string> = {
  tenantId: 'tenant_id',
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
  const { setClauses, values, nextIndex } = buildSet(fields as Record<string, unknown>, BANNER_COL_MAP);
  if (setClauses.length === 0) {
    const rows = await queryDb<PromoBanner>(`SELECT ${BANNER_SELECT_COLS} FROM promo_banners WHERE id = $1`, [id]);
    return rows[0] ?? null;
  }
  values.push(id);
  const rows = await queryDb<PromoBanner>(
    `UPDATE promo_banners SET ${setClauses.join(', ')} WHERE id = $${nextIndex}
     RETURNING ${BANNER_SELECT_COLS}`,
    values,
  );
  return rows[0] ?? null;
}

export async function deleteBanner(id: string): Promise<void> {
  await queryDb(`DELETE FROM promo_banners WHERE id = $1`, [id]);
}

// ─── Mobile Promo ─────────────────────────────────────────────────────────────

export async function getMobilePromo(tenantId: string): Promise<MobilePromoConfig | null> {
  const rows = await queryDb<MobilePromoConfig>(
    `SELECT ${MOBILE_PROMO_SELECT_COLS} FROM mobile_promo_configs WHERE tenant_id = $1`,
    [tenantId],
  );
  return rows[0] ?? null;
}

const MOBILE_PROMO_COL_MAP: Record<string, string> = {
  popupEnabled: 'popup_enabled',
  popupTitle: 'popup_title',
  popupDescription: 'popup_description',
  popupImageUrl: 'popup_image_url',
  popupButtonText: 'popup_button_text',
};

export async function upsertMobilePromo(
  tenantId: string,
  fields: Partial<MobilePromoConfig>,
): Promise<MobilePromoConfig> {
  const id = newId();
  const { setClauses, values } = buildSet(fields as Record<string, unknown>, MOBILE_PROMO_COL_MAP);

  const updatePart = setClauses.length > 0
    ? `DO UPDATE SET ${setClauses.map((c) => {
        const match = c.match(/^(\S+) = \$(\d+)$/);
        if (!match) return c;
        return `${match[1]} = EXCLUDED.${match[1]}`;
      }).join(', ')}`
    : 'DO NOTHING';

  const rows = await queryDb<MobilePromoConfig>(
    `INSERT INTO mobile_promo_configs (
      id, tenant_id, popup_enabled, popup_title, popup_description, popup_image_url, popup_button_text
    ) VALUES ($1, $2,
      COALESCE($3, false),
      COALESCE($4, ''),
      COALESCE($5, ''),
      $6,
      COALESCE($7, '')
    )
    ON CONFLICT (tenant_id) ${updatePart}
    RETURNING ${MOBILE_PROMO_SELECT_COLS}`,
    [
      id,
      tenantId,
      (fields as Record<string, unknown>).popupEnabled ?? null,
      (fields as Record<string, unknown>).popupTitle ?? null,
      (fields as Record<string, unknown>).popupDescription ?? null,
      (fields as Record<string, unknown>).popupImageUrl ?? null,
      (fields as Record<string, unknown>).popupButtonText ?? null,
    ],
  );
  return rows[0];
}

// ─── QR Scan Events ──────────────────────────────────────────────────────────

/** Inserta un registro individual en qr_scan_events (para tendencia diaria). */
export async function recordQrScan(tenantId: string): Promise<void> {
  await queryDb(
    `INSERT INTO qr_scan_events (tenant_id, scanned_at) VALUES ($1, NOW())`,
    [tenantId],
  );
}

export interface DailyQrCount {
  date: string;   // 'YYYY-MM-DD'
  count: number;
}

/**
 * Devuelve el conteo de escaneos QR agrupado por día para los últimos N días.
 * Los días sin escaneos NO aparecen en el resultado (el frontend los rellena con 0).
 */
export async function getDailyQrScans(
  tenantId: string,
  days = 30,
): Promise<DailyQrCount[]> {
  return queryDb<DailyQrCount>(
    `SELECT
       TO_CHAR(scanned_at AT TIME ZONE 'America/Mexico_City', 'YYYY-MM-DD') AS date,
       COUNT(*)::int AS count
     FROM qr_scan_events
     WHERE tenant_id = $1
       AND scanned_at >= NOW() - ($2 || ' days')::INTERVAL
     GROUP BY date
     ORDER BY date ASC`,
    [tenantId, days],
  );
}

