export const dynamic = 'force-dynamic';

import { after, NextRequest, NextResponse } from 'next/server';
import {
  deleteTenant,
  getTenantById,
  toPublicTenant,
  updateTenant,
} from '@/lib/db/queries';
import { checkTenantLicense } from '@/lib/license';
import {
  hasAdminSession,
  isSuperadmin,
  requireSuperadmin,
  unauthorized,
} from '@/lib/api-auth';
import { deleteTenantAssetsFromR2 } from '@/lib/r2';
import {
  formatZodError,
  updateTenantAdminSchema,
  updateTenantSuperadminSchema,
} from '@/lib/validation';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const tenant = await getTenantById(id);
    if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const privileged = isSuperadmin(req) || hasAdminSession(req, tenant.slug);
    if (!privileged) {
      return NextResponse.json(toPublicTenant(tenant));
    }

    const lic = checkTenantLicense(tenant);
    return NextResponse.json({
      ...tenant,
      isLicenseExpired: lic.isExpired,
    });
  } catch (err: unknown) {
    console.error('[API GET /tenants/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const raw = await req.json();
    const superadmin = isSuperadmin(req);

    if (!superadmin) {
      const existing = await getTenantById(id);
      if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      if (!hasAdminSession(req, existing.slug)) return unauthorized();

      const lic = checkTenantLicense(existing);
      if (lic.isExpired || lic.isPaused) {
        return NextResponse.json(
          { error: 'Tu licencia no está activa. Contacta soporte para guardar cambios.' },
          { status: 403 },
        );
      }

      const parsed = updateTenantAdminSchema.safeParse(raw);
      if (!parsed.success) {
        return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
      }
      const updated = await updateTenant(id, parsed.data);
      if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json({
        ...updated,
        isLicenseExpired: checkTenantLicense(updated).isExpired,
      });
    }

    const parsed = updateTenantSuperadminSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }
    const updated = await updateTenant(id, parsed.data);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({
      ...updated,
      isLicenseExpired: checkTenantLicense(updated).isExpired,
    });
  } catch (err: unknown) {
    console.error('[API PATCH /tenants/[id]]', err);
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
    if (!tenant) return NextResponse.json({ error: 'Cuenta no encontrada' }, { status: 404 });

    await deleteTenant(id);
    after(async () => {
      await deleteTenantAssetsFromR2(id);
    });

    return NextResponse.json({ success: true, message: 'Cuenta eliminada correctamente' });
  } catch (err: unknown) {
    console.error('[API DELETE /tenants/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
