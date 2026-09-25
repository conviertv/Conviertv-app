export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getTenantById, updateTenant, deleteTenant } from '@/lib/db/queries';
import { checkTenantLicense } from '@/lib/license';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const tenant = await getTenantById(id);
    if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const lic = checkTenantLicense(tenant);
    return NextResponse.json({
      ...tenant,
      isLicenseExpired: lic.isExpired,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const body = await req.json();
    const tenant = await updateTenant(id, body);
    if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const lic = checkTenantLicense(tenant);
    return NextResponse.json({
      ...tenant,
      isLicenseExpired: lic.isExpired,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const tenant = await getTenantById(id);
    if (!tenant) return NextResponse.json({ error: 'Negocio no encontrado' }, { status: 404 });
    await deleteTenant(id);
    return NextResponse.json({ success: true, message: 'Negocio eliminado correctamente' }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    console.error('Error al eliminar tenant:', err);
    return NextResponse.json({ error: `Error en base de datos: ${message}` }, { status: 500 });
  }
}
