export const dynamic = 'force-dynamic';

import { after, NextRequest, NextResponse } from 'next/server';
import { requireResourceAccess } from '@/lib/api-auth';
import { deleteScreen, getScreenById, updateScreen } from '@/lib/db/queries';
import { deleteFromR2ByUrl } from '@/lib/r2';
import { formatZodError, updateScreenSchema } from '@/lib/validation';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'screens', id);
    if (error) return error;
    const screen = await getScreenById(id);
    if (!screen) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(screen);
  } catch (err: unknown) {
    console.error('[API GET /screens/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'screens', id, {
      requireActiveLicense: true,
    });
    if (error) return error;

    const raw = await req.json();
    const parsed = updateScreenSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    // Normalizar sentinel '__all__' legado a null
    const cleanData = {
      ...parsed.data,
      ...(parsed.data.assignedCategoryId === '__all__' ? { assignedCategoryId: null } : {}),
    };

    const previous = await getScreenById(id);
    const screen = await updateScreen(id, cleanData);
    if (!screen) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    // Si se reemplazó un video R2 anterior, purgar el antiguo en segundo plano
    if (previous?.loopVideoUrl && cleanData.loopVideoUrl !== undefined && cleanData.loopVideoUrl !== previous.loopVideoUrl) {
      const oldUrl = previous.loopVideoUrl;
      after(async () => {
        await deleteFromR2ByUrl(oldUrl);
      });
    }

    return NextResponse.json(screen);
  } catch (err: unknown) {
    console.error('[API PATCH /screens/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'screens', id, {
      requireActiveLicense: true,
    });
    if (error) return error;

    const deleted = await deleteScreen(id);
    if (deleted?.loopVideoUrl) {
      const url = deleted.loopVideoUrl;
      after(async () => {
        await deleteFromR2ByUrl(url);
      });
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API DELETE /screens/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
