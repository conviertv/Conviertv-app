export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { deleteCategory, updateCategory } from '@/lib/db/queries';
import { requireResourceAccess } from '@/lib/api-auth';
import { formatZodError, updateCategorySchema } from '@/lib/validation';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'categories', id, {
      requireActiveLicense: true,
    });
    if (error) return error;

    const raw = await req.json();
    const parsed = updateCategorySchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const item = await updateCategory(id, parsed.data);
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(item);
  } catch (err: unknown) {
    console.error('[API PATCH /categories/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'categories', id, {
      requireActiveLicense: true,
    });
    if (error) return error;

    await deleteCategory(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API DELETE /categories/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
