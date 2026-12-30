export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { getCategoriesByTenant, createCategory } from '@/lib/db/queries';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    const categories = await getCategoriesByTenant(tenantId);
    return NextResponse.json(categories);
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
    const category = await createCategory(body);
    return NextResponse.json(category, { status: 201 });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
