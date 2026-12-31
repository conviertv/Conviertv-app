export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { createCategory, getCategoriesByTenant } from '@/lib/db/queries';
import { createCategorySchema, formatZodError } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });
    const categories = await getCategoriesByTenant(tenantId);
    return NextResponse.json(categories);
  } catch (err: unknown) {
    console.error('[API GET /categories]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = createCategorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const denied = await requireTenantAccess(req, parsed.data.tenantId, {
      requireActiveLicense: true,
    });
    if (denied) return denied;

    const category = await createCategory(parsed.data);
    return NextResponse.json(category, { status: 201 });
  } catch (err: unknown) {
    console.error('[API POST /categories]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
