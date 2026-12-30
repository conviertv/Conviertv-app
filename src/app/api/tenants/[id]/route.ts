export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getTenantById, updateTenant, deleteTenant } from '@/lib/db/queries';
import { checkTenantLicense } from '@/lib/license';
import { isSuperadmin, hasAdminSession, requireSuperadmin, unauthorized } from '@/lib/api-auth';

// Campos que el dueño (admin) puede modificar de su propio negocio.
// Licencia, cupos y estado SOLO los modifica el superadmin.
const ADMIN_EDITABLE = ['logoUrl', 'businessName', 'phone', 'ownerEmail', 'currency', 'adminPin'] as const;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const base = await getTenantById(id);
    if (!base) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const privileged = isSuperadmin(req) || hasAdminSession(req, base.slug);
    const tenant = privileged ? (await getTenantById(id, true)) ?? base : base;
    const lic = checkTenantLicense(tenant);
    return NextResponse.json({
      ...tenant,
      isLicenseExpired: lic.isExpired,
    });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json();
    let fields: Record<string, unknown>;

    if (isSuperadmin(req)) {
      fields = body;
    } else {
      const existing = await getTenantById(id);
      if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      if (!hasAdminSession(req, existing.slug)) return unauthorized();
      fields = {};
      for (const key of ADMIN_EDITABLE) {
        if (body[key] !== undefined) fields[key] = body[key];
      }
      if (fields.adminPin !== undefined && !/^\d{6}$/.test(String(fields.adminPin))) {
        return NextResponse.json({ error: 'El PIN debe tener exactamente 6 dígitos.' }, { status: 400 });
      }
    }

    const tenant = await updateTenant(id, fields);
    if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const lic = checkTenantLicense(tenant);
    return NextResponse.json({
      ...tenant,
      isLicenseExpired: lic.isExpired,
    });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const denied = requireSuperadmin(req);
    if (denied) return denied;
    const { id } = await params;
    const tenant = await getTenantById(id);
    if (!tenant) return NextResponse.json({ error: 'Negocio no encontrado' }, { status: 404 });
    await deleteTenant(id);
    return NextResponse.json({ success: true, message: 'Negocio eliminado correctamente' }, { status: 200 });
  } catch (err: unknown) {
    console.error('Error al eliminar tenant:', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
