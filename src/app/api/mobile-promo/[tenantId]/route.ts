export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { getMobilePromo, upsertMobilePromo } from '@/lib/db/queries';
import { formatZodError, updateMobilePromoSchema } from '@/lib/validation';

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
    console.error('[API GET /mobile-promo]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  try {
    const { tenantId } = await params;
    const denied = await requireTenantAccess(req, tenantId, {
      requireActiveLicense: true,
    });
    if (denied) return denied;

    const raw = await req.json();
    const parsed = updateMobilePromoSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const promo = await upsertMobilePromo(tenantId, parsed.data);
    return NextResponse.json(promo);
  } catch (err: unknown) {
    console.error('[API PATCH /mobile-promo]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
