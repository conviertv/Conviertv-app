export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { updateBanner, deleteBanner } from '@/lib/db/queries';
import { requireResourceAccess } from '@/lib/api-auth';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const denied = await requireResourceAccess(req, 'promo_banners', id);
    if (denied) return denied;
    const body = await req.json();
    delete body.tenantId;
    delete body.id;
    const item = await updateBanner(id, body);
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(item);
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
    const { id } = await params;
    const denied = await requireResourceAccess(req, 'promo_banners', id);
    if (denied) return denied;
    await deleteBanner(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}