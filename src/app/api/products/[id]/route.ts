export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { requireResourceAccess } from '@/lib/api-auth';
import { getProductById, updateProduct, deleteProduct } from '@/lib/db/queries';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const product = await getProductById(id);
    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(product);
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const denied = await requireResourceAccess(req, 'products', id);
    if (denied) return denied;
    const body = await req.json();
    if (body.categoryId !== undefined) {
      if (!body.categoryId || typeof body.categoryId !== 'string' || !body.categoryId.trim()) {
        return NextResponse.json(
          { error: 'El producto debe tener asignada una categoría válida. No puede dejarse vacía.' },
          { status: 400 }
        );
      }
    }
    const product = await updateProduct(id, { ...body, updatedAt: new Date().toISOString() });
    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(product);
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
    const denied = await requireResourceAccess(req, 'products', id);
    if (denied) return denied;
    await deleteProduct(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
