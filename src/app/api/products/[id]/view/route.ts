export const dynamic = "force-dynamic";

import { NextRequest, NextResponse } from 'next/server';
import { incrementProductViews } from '@/lib/db/queries';

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    await incrementProductViews(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
