export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { createScreenAtomic, getScreensByTenant } from '@/lib/db/queries';
import { createScreenSchema, formatZodError } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });
    const denied = await requireTenantAccess(req, tenantId);
    if (denied) return denied;
    const screens = await getScreensByTenant(tenantId);
    return NextResponse.json(screens);
  } catch (err: unknown) {
    console.error('[API GET /screens]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = createScreenSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const denied = await requireTenantAccess(req, parsed.data.tenantId, {
      requireActiveLicense: true,
    });
    if (denied) return denied;

    const result = await createScreenAtomic(parsed.data);
    if (result.error || !result.screen) {
      return NextResponse.json({ error: result.error ?? 'Error al crear pantalla' }, { status: result.status ?? 400 });
    }
    return NextResponse.json(result.screen, { status: 201 });
  } catch (err: unknown) {
    console.error('[API POST /screens]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
