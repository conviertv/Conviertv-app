export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import {
  categoryBelongsToTenant,
  createProduct,
  getProductsByTenant,
} from '@/lib/db/queries';
import { createProductSchema, formatZodError } from '@/lib/validation';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId es requerido' }, { status: 400 });
    const products = await getProductsByTenant(tenantId);
    return NextResponse.json(products);
  } catch (err: unknown) {
    console.error('[API GET /products]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = createProductSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const data = parsed.data;
    const denied = await requireTenantAccess(req, data.tenantId, {
      requireActiveLicense: true,
    });
    if (denied) return denied;

    const validCategory = await categoryBelongsToTenant(data.categoryId, data.tenantId);
    if (!validCategory) {
      return NextResponse.json(
        { error: 'La categoría asignada no existe o no pertenece a esta cuenta.' },
        { status: 400 },
      );
    }

    const product = await createProduct(data);
    return NextResponse.json(product, { status: 201 });
  } catch (err: unknown) {
    console.error('[API POST /products]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
