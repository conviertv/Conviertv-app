export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getAllTenants, getTenantBySlug, createTenant } from '@/lib/db/queries';

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get('slug');
    if (slug) {
      const tenant = await getTenantBySlug(slug);
      if (!tenant) return NextResponse.json({ error: 'Not found' }, { status: 404 });
      return NextResponse.json(tenant);
    }
    const tenants = await getAllTenants();
    return NextResponse.json(tenants);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const tenant = await createTenant(body);
    return NextResponse.json(tenant, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
