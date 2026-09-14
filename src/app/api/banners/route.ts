export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getBannersByTenant, createBanner, getTenantById } from '@/lib/db/queries';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    const banners = await getBannersByTenant(tenantId);
    return NextResponse.json(banners);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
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
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
