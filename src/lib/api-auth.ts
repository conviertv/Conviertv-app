import { NextRequest, NextResponse } from 'next/server';
import { verifySessionToken, SUPERADMIN_SESSION_MAX_AGE, isValidSlug } from '@/lib/auth';
import { queryDb } from '@/lib/db/client';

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

/** true si hay sesión superadmin o cualquier sesión admin válida */
export function hasAnySession(req: NextRequest): boolean {
  if (isSuperadmin(req)) return true;
  return req.cookies.getAll().some((c) => {
    if (!c.name.startsWith(ADMIN_COOKIE_PREFIX)) return false;
    const slug = c.name.slice(ADMIN_COOKIE_PREFIX.length);
    return isValidSlug(slug) && verifySessionToken(c.value, 'admin', slug);
  });
}

/** Devuelve una respuesta de error si NO es superadmin; null si es válido. */
export function requireSuperadmin(req: NextRequest): NextResponse | null {
  return isSuperadmin(req) ? null : unauthorized();
}

export function requireAnySession(req: NextRequest): NextResponse | null {
  return hasAnySession(req) ? null : unauthorized();
}

/** Superadmin o admin de ESE tenant. */
export async function requireTenantAccess(req: NextRequest, tenantId: string | null | undefined): Promise<NextResponse | null> {
  if (!tenantId) return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });
  if (isSuperadmin(req)) return null;
  const rows = await queryDb<{ slug: string }>('SELECT slug FROM tenants WHERE id = $1', [tenantId]);
  if (!rows[0]) return NextResponse.json({ error: 'Negocio no encontrado' }, { status: 404 });
  return hasAdminSession(req, rows[0].slug) ? null : unauthorized();
}

type ResourceTable = 'products' | 'categories' | 'promo_banners' | 'screens';
const TABLES: ResourceTable[] = ['products', 'categories', 'promo_banners', 'screens'];

/** Comprueba que el recurso pertenece a un tenant al que la sesión tiene acceso. */
export async function requireResourceAccess(req: NextRequest, table: ResourceTable, id: string): Promise<NextResponse | null> {
  if (!TABLES.includes(table)) return unauthorized();
  if (isSuperadmin(req)) return null;
  const rows = await queryDb<{ tenant_id: string }>(`SELECT tenant_id FROM ${table} WHERE id = $1`, [id]);
  if (!rows[0]) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return requireTenantAccess(req, rows[0].tenant_id);
}
