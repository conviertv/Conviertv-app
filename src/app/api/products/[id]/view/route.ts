export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { incrementProductViews } from '@/lib/db/queries';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    if (!(await rateLimit(`pview:${clientIp(req)}:${id}`, 5, 10 * 60 * 1000))) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }
    await incrementProductViews(id);
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API POST /products/[id]/view]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
