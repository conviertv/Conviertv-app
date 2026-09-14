export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getMobilePromo, upsertMobilePromo } from '@/lib/db/queries';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  try {
    const { tenantId } = await params;
    const promo = await getMobilePromo(tenantId);
    if (!promo) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(promo);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  try {
    const { tenantId } = await params;
    const body = await req.json();
    const promo = await upsertMobilePromo(tenantId, body);
    return NextResponse.json(promo);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
