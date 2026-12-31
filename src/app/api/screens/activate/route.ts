export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { activateScreenByCodeAtomic } from '@/lib/db/queries';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';
import { activateScreenSchema, formatZodError } from '@/lib/validation';

// POST /api/screens/activate
// Endpoint público para vincular una Smart TV mediante código secreto único.
export async function POST(req: NextRequest) {
  try {
    if (!(await rateLimit(`activate:${clientIp(req)}`, 15, 10 * 60 * 1000))) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }

    const raw = await req.json();
    const parsed = activateScreenSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: formatZodError(parsed.error) }, { status: 400 });
    }

    const result = await activateScreenByCodeAtomic(parsed.data.pairingCode, parsed.data.slug);
    if (result.error || !result.screen) {
      return NextResponse.json({ error: result.error ?? 'Error al vincular pantalla' }, { status: result.status ?? 400 });
    }

    return NextResponse.json({ screen: result.screen });
  } catch (err: unknown) {
    console.error('[API /screens/activate]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
