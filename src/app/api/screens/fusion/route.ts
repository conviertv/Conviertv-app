export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { dissolveFusion, fuseScreens, getScreensByTenant } from '@/lib/db/queries';
import { formatZodError, fusionActionSchema } from '@/lib/validation';

export async function POST(req: NextRequest) {
  try {
    const raw = await req.json();
    const parsed = fusionActionSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const data = parsed.data;
    const denied = await requireTenantAccess(req, data.tenantId, {
      requireActiveLicense: true,
    });
    if (denied) return denied;

    if (data.action === 'fuse') {
      const owned = new Set((await getScreensByTenant(data.tenantId)).map((s) => s.id));
      if (!data.screenIds.every((sid) => owned.has(sid))) {
        return NextResponse.json({ error: 'Pantallas inválidas' }, { status: 403 });
      }
      const updatedScreens = await fuseScreens(data.tenantId, data.screenIds, data.layout);
      return NextResponse.json({ success: true, screens: updatedScreens });
    }

    const updatedScreens = await dissolveFusion(data.tenantId, data.fusionGroupId);
    return NextResponse.json({ success: true, screens: updatedScreens });
  } catch (err: unknown) {
    console.error('[API /screens/fusion]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
