export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { requireResourceAccess } from '@/lib/api-auth';
import { unpairScreen } from '@/lib/db/queries';

// DELETE /api/screens/[id]/unpair — Desempareja una TV (Admin del negocio o Superadmin)
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const { error } = await requireResourceAccess(req, 'screens', id);
    if (error) return error;

    const updated = await unpairScreen(id);
    if (!updated) {
      return NextResponse.json({ error: 'Pantalla no encontrada' }, { status: 404 });
    }

    return NextResponse.json({ screen: updated });
  } catch (err: unknown) {
    console.error('[API DELETE /screens/[id]/unpair]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
