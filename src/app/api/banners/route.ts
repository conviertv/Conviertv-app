export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { createBannerAtomic, getBannersByTenant } from '@/lib/db/queries';
import { createBannerSchema, formatZodError } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });
    const banners = await getBannersByTenant(tenantId);
    return NextResponse.json(banners);
  } catch (err: unknown) {
    console.error('[API GET /banners]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = createBannerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const denied = await requireTenantAccess(req, parsed.data.tenantId, {
      requireActiveLicense: true,
    });
    if (denied) return denied;

    const result = await createBannerAtomic(parsed.data);
    if (result.error || !result.banner) {
      return NextResponse.json({ error: result.error ?? 'Error al crear banner' }, { status: result.status ?? 400 });
    }
    return NextResponse.json(result.banner, { status: 201 });
  } catch (err: unknown) {
    console.error('[API POST /banners]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
