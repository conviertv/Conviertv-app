export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { fuseScreens, dissolveFusion } from '@/lib/db/queries';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, tenantId, screenIds, fusionGroupId, layout } = body;

    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId es obligatorio' }, { status: 400 });
    }

    if (action === 'fuse') {
      if (!Array.isArray(screenIds) || screenIds.length < 2 || screenIds.length > 3) {
        return NextResponse.json({ error: 'Se requieren exactamente 2 o 3 pantallas para fusionar' }, { status: 400 });
      }
      const updatedScreens = await fuseScreens(tenantId, screenIds, layout || 'complementary');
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
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
