export const dynamic = 'force-dynamic';

import { after, NextRequest, NextResponse } from 'next/server';
import { deleteBanner, getBannerById, updateBanner } from '@/lib/db/queries';
import { requireResourceAccess } from '@/lib/api-auth';
import { deleteFromR2ByUrl } from '@/lib/r2';
import { formatZodError, updateBannerSchema } from '@/lib/validation';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'promo_banners', id, {
      requireActiveLicense: true,
    });
    if (error) return error;

    const raw = await req.json();
    const parsed = updateBannerSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const previous = await getBannerById(id);
    const item = await updateBanner(id, parsed.data);
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    if (previous?.imageUrl && parsed.data.imageUrl !== undefined && parsed.data.imageUrl !== previous.imageUrl) {
      const oldUrl = previous.imageUrl;
      after(async () => {
        await deleteFromR2ByUrl(oldUrl);
      });
    }

    return NextResponse.json(item);
  } catch (err: unknown) {
    console.error('[API PATCH /banners/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'promo_banners', id, {
      requireActiveLicense: true,
    });
    if (error) return error;

    const deleted = await deleteBanner(id);
    if (deleted?.imageUrl) {
      const url = deleted.imageUrl;
      after(async () => {
        await deleteFromR2ByUrl(url);
      });
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API DELETE /banners/[id]]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
