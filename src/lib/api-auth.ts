import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken, SUPERADMIN_SESSION_MAX_AGE, isValidSlug } from '@/lib/auth';
import { queryDb } from '@/lib/db/client';
import { checkTenantLicense } from '@/lib/license';

const ADMIN_COOKIE_PREFIX = 'ptv_admin_';

export function unauthorized() {
  return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
}

export function isSuperadmin(req: NextRequest): boolean {
  const c = req.cookies.get('ptv_superadmin');
  return !!c && verifySessionToken(c.value, 'superadmin', undefined, SUPERADMIN_SESSION_MAX_AGE);
}

export function hasAdminSession(req: NextRequest, slug: string): boolean {
  if (!isValidSlug(slug)) return false;
  const c = req.cookies.get(`${ADMIN_COOKIE_PREFIX}${slug}`);
  return !!c && verifySessionToken(c.value, 'admin', slug);
}

/** Devuelve todos los slugs de negocios con sesión admin válida en las cookies actuales. */
export function getAuthenticatedAdminSlugs(req: NextRequest): string[] {
  const slugs: string[] = [];
  for (const c of req.cookies.getAll()) {
    if (!c.name.startsWith(ADMIN_COOKIE_PREFIX)) continue;
    const slug = c.name.slice(ADMIN_COOKIE_PREFIX.length);
    if (isValidSlug(slug) && verifySessionToken(c.value, 'admin', slug)) {
      slugs.push(slug);
    }
  }
  return slugs;
}

export function hasAnySession(req: NextRequest): boolean {
  return isSuperadmin(req) || getAuthenticatedAdminSlugs(req).length > 0;
}

export function requireSuperadmin(req: NextRequest): NextResponse | null {
  return isSuperadmin(req) ? null : unauthorized();
}

export function requireAnySession(req: NextRequest): NextResponse | null {
  return hasAnySession(req) ? null : unauthorized();
}

interface TenantAuthRow {
  id: string;
  slug: string;
  license_status: string;
  trial_ends_at: string;
  license_expires_at: string | null;
}

/**
 * Verifica que el caller es Superadmin o Admin autenticado del `tenantId`.
 * Si `requireActiveLicense` es true (escrituras), bloquea con 403 si la licencia
 * está expirada o pausada (Superadmin siempre puede operar para soporte).
 */
export async function requireTenantAccess(
  req: NextRequest,
  tenantId: string | null | undefined,
  opts: { requireActiveLicense?: boolean } = {},
): Promise<NextResponse | null> {
  if (!tenantId) return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });

  const superadmin = isSuperadmin(req);
  const rows = await queryDb<TenantAuthRow>(
    `SELECT id, slug, license_status, trial_ends_at, license_expires_at
     FROM tenants WHERE id = $1`,
    [tenantId],
  );
  const row = rows[0];
  if (!row) return NextResponse.json({ error: 'Negocio no encontrado' }, { status: 404 });

  if (!superadmin && !hasAdminSession(req, row.slug)) {
    return unauthorized();
  }

  if (opts.requireActiveLicense && !superadmin) {
    const lic = checkTenantLicense({
      licenseStatus: row.license_status,
      trialEndsAt: row.trial_ends_at,
      licenseExpiresAt: row.license_expires_at,
    });
    if (lic.isExpired || lic.isPaused) {
      return NextResponse.json(
        {
          error: lic.isPaused
            ? 'Tu suscripción está pausada. Contacta soporte para reactivarla.'
            : 'Tu licencia ha expirado. Renueva tu suscripción para guardar cambios.',
          code: lic.isPaused ? 'LICENSE_PAUSED' : 'LICENSE_EXPIRED',
        },
        { status: 403 },
      );
    }
  }

  return null;
}

type ResourceTable = 'products' | 'categories' | 'promo_banners' | 'screens';
const TABLES: ResourceTable[] = ['products', 'categories', 'promo_banners', 'screens'];

export async function requireResourceAccess(
  req: NextRequest,
  table: ResourceTable,
  id: string,
  opts: { requireActiveLicense?: boolean } = {},
): Promise<{ error: NextResponse | null; tenantId?: string }> {
  if (!TABLES.includes(table)) return { error: unauthorized() };
  const rows = await queryDb<{ tenant_id: string }>(
    `SELECT tenant_id FROM ${table} WHERE id = $1`,
    [id],
  );
  if (!rows[0]) {
    return { error: NextResponse.json({ error: 'Recurso no encontrado' }, { status: 404 }) };
  }
  const tenantId = rows[0].tenant_id;
  const error = await requireTenantAccess(req, tenantId, opts);
  return { error, tenantId };
}

/**
 * Resuelve el tenantId autorizado para una subida de archivos a R2,
 * asegurando aislamiento de carpeta (`tenants/${tenantId}/...`) y licencia activa.
 */
export async function resolveUploadTenant(
  req: NextRequest,
  requestedTenantId?: string | null,
): Promise<{ tenantId?: string; error: NextResponse | null }> {
  if (requestedTenantId) {
    const error = await requireTenantAccess(req, requestedTenantId, { requireActiveLicense: true });
    return { tenantId: error ? undefined : requestedTenantId, error };
  }

  if (isSuperadmin(req)) {
    return { tenantId: 'superadmin', error: null };
  }

  const slugs = getAuthenticatedAdminSlugs(req);
  if (slugs.length === 0) return { error: unauthorized() };

  // Usar la sesión admin activa (si hay varias, la primera válida)
  const rows = await queryDb<TenantAuthRow>(
    `SELECT id, slug, license_status, trial_ends_at, license_expires_at
     FROM tenants WHERE slug = $1`,
    [slugs[0]],
  );
  const row = rows[0];
  if (!row) return { error: unauthorized() };

  const lic = checkTenantLicense({
    licenseStatus: row.license_status,
    trialEndsAt: row.trial_ends_at,
    licenseExpiresAt: row.license_expires_at,
  });
  if (lic.isExpired || lic.isPaused) {
    return {
      error: NextResponse.json(
        { error: 'Tu licencia no está activa. Renueva para subir archivos.' },
        { status: 403 },
      ),
    };
  }

  return { tenantId: row.id, error: null };
}
