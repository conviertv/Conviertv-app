export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { getBannersByTenant, createBanner, getTenantById } from '@/lib/db/queries';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    const banners = await getBannersByTenant(tenantId);
    return NextResponse.json(banners);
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
    const tenantId: string = body.tenantId;

    if (!tenantId) return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });

    const [tenant, existingBanners] = await Promise.all([
      getTenantById(tenantId),
      getBannersByTenant(tenantId),
    ]);

    if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    if (existingBanners.length >= tenant.maxBanners) {
      return NextResponse.json({ error: 'Límite de banners alcanzado' }, { status: 403 });
    }

    const banner = await createBanner(body);
    return NextResponse.json(banner, { status: 201 });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
