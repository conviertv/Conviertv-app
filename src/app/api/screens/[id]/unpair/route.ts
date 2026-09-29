export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { unpairScreen, getScreenById, getTenantBySlug } from '@/lib/db/queries';
import { verifySessionToken } from '@/lib/auth';

// DELETE /api/screens/[id]/unpair?slug=xxx
// Desempareja una TV, liberando el slot. Requiere sesión admin.
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const slug = req.nextUrl.searchParams.get('slug');
    if (!slug) return NextResponse.json({ error: 'slug requerido' }, { status: 400 });

    // Verificar sesión admin con token firmado
    const sessionCookie = req.cookies.get(`ptv_admin_${slug}`);
    if (!sessionCookie || !verifySessionToken(sessionCookie.value, 'admin', slug)) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
    }

    // Verificar que la screen pertenece al tenant correcto
    const tenant = await getTenantBySlug(slug);
    const screen = await getScreenById(id);
    if (!screen || !tenant || screen.tenantId !== tenant.id) {
      return NextResponse.json({ error: 'Pantalla no encontrada' }, { status: 404 });
    }

    const updated = await unpairScreen(id);
    return NextResponse.json({ screen: updated });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
