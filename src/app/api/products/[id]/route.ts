export const dynamic = 'force-dynamic';

import { after, NextRequest, NextResponse } from 'next/server';
import { requireResourceAccess } from '@/lib/api-auth';
import {
  categoryBelongsToTenant,
  deleteProduct,
  getProductById,
  updateProduct,
} from '@/lib/db/queries';
import { deleteFromR2ByUrl } from '@/lib/r2';
import { formatZodError, updateProductSchema } from '@/lib/validation';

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
    console.error('[API GET /products/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error, tenantId } = await requireResourceAccess(req, 'products', id, {
      requireActiveLicense: true,
    });
    if (error || !tenantId) return error ?? NextResponse.json({ error: 'No autorizado' }, { status: 401 });

    const raw = await req.json();
    const parsed = updateProductSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    if (parsed.data.categoryId !== undefined) {
      const validCat = await categoryBelongsToTenant(parsed.data.categoryId, tenantId);
      if (!validCat) {
        return NextResponse.json(
          { error: 'La categoría seleccionada no es válida para esta cuenta.' },
          { status: 400 },
        );
      }
    }

    const previous = await getProductById(id);
    const product = await updateProduct(id, parsed.data);
    if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (previous?.imageUrl && parsed.data.imageUrl !== undefined && parsed.data.imageUrl !== previous.imageUrl) {
      const oldUrl = previous.imageUrl;
      after(async () => {
        await deleteFromR2ByUrl(oldUrl);
      });
    }

    return NextResponse.json(product);
  } catch (err: unknown) {
    console.error('[API PATCH /products/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'products', id, {
      requireActiveLicense: true,
    });
    if (error) return error;

    const deleted = await deleteProduct(id);
    if (deleted?.imageUrl) {
      const url = deleted.imageUrl;
      after(async () => {
        await deleteFromR2ByUrl(url);
      });
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API DELETE /products/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
