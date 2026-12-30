export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { requireResourceAccess } from '@/lib/api-auth';
import { getScreenById, updateScreen, deleteScreen } from '@/lib/db/queries';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const denied = await requireResourceAccess(req, 'screens', id);
    if (denied) return denied;
    const screen = await getScreenById(id);
    if (!screen) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(screen);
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
    const denied = await requireResourceAccess(req, 'screens', id);
    if (denied) return denied;
    const body = await req.json();
    const screen = await updateScreen(id, body);
    if (!screen) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(screen);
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
    const denied = await requireResourceAccess(req, 'screens', id);
    if (denied) return denied;
    await deleteScreen(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
