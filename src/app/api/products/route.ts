export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { getProductsByTenant, createProduct } from '@/lib/db/queries';

export async function GET(req: NextRequest) {
  try {
    const tenantId = req.nextUrl.searchParams.get('tenantId');
    if (!tenantId) return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    const products = await getProductsByTenant(tenantId);
    return NextResponse.json(products);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.categoryId || typeof body.categoryId !== 'string' || !body.categoryId.trim()) {
      return NextResponse.json(
        { error: 'No se puede crear un producto sin una categoría asignada. Primero debes crear una categoría.' },
        { status: 400 }
      );
    }

    if (body.tenantId) {
      const { getCategoriesByTenant } = await import('@/lib/db/queries');
      const categories = await getCategoriesByTenant(body.tenantId);
      if (categories.length === 0) {
        return NextResponse.json(
          { error: 'Este negocio no tiene categorías registradas. Primero debes crear al menos una categoría antes de ingresar productos.' },
          { status: 400 }
        );
      }
      const categoryExists = categories.some((c) => c.id === body.categoryId);
      if (!categoryExists) {
        return NextResponse.json(
          { error: 'La categoría asignada no es válida o no existe en este negocio.' },
          { status: 400 }
        );
      }
    }

    const product = await createProduct(body);
    return NextResponse.json(product, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
