export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { getScreensByTenant, createScreen } from '@/lib/db/queries';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    const denied = await requireTenantAccess(req, tenantId);
    if (denied) return denied;
    const screens = await getScreensByTenant(tenantId);
    return NextResponse.json(screens);
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const denied = await requireTenantAccess(req, (await req.clone().json()).tenantId);
    if (denied) return denied;
    const body = await req.json();
    const screen = await createScreen(body);
    return NextResponse.json(screen, { status: 201 });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
