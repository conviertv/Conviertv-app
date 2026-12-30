export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { requireTenantAccess } from '@/lib/api-auth';
import { fuseScreens, dissolveFusion, getScreensByTenant } from '@/lib/db/queries';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, tenantId, screenIds, fusionGroupId, layout } = body;

    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId es obligatorio' }, { status: 400 });
    }

    const denied = await requireTenantAccess(req, tenantId);

    if (denied) return denied;

    if (action === 'fuse') {
      if (!Array.isArray(screenIds) || screenIds.length < 2 || screenIds.length > 4) {
        return NextResponse.json({ error: 'Se requieren entre 2 y 4 pantallas para fusionar' }, { status: 400 });
      }
      const owned = new Set((await getScreensByTenant(tenantId)).map((s) => s.id));
      if (!screenIds.every((sid: string) => owned.has(sid))) {
        return NextResponse.json({ error: 'Pantallas inválidas' }, { status: 403 });
      }const updatedScreens = await fuseScreens(tenantId, screenIds, layout || 'complementary');
      return NextResponse.json({ success: true, screens: updatedScreens });
    }

    if (action === 'dissolve') {
      if (!fusionGroupId) {
        return NextResponse.json({ error: 'fusionGroupId es obligatorio para disolver' }, { status: 400 });
      }
      const updatedScreens = await dissolveFusion(tenantId, fusionGroupId);
      return NextResponse.json({ success: true, screens: updatedScreens });
    }

    return NextResponse.json({ error: 'Acción inválida. Usa "fuse" o "dissolve"' }, { status: 400 });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
