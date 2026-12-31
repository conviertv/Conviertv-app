export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { recordQrScanAtomic } from '@/lib/db/queries';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ tenantId: string }> },
) {
  try {
    const { tenantId } = await params;
    if (!(await rateLimit(`qr:${clientIp(req)}:${tenantId}`, 10, 30 * 60 * 1000))) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }

    const ok = await recordQrScanAtomic(tenantId);
    if (!ok) {
      return NextResponse.json({ error: 'Cuenta no encontrada' }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    console.error('[API POST /qr-scan]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
