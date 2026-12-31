export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { findTenantsByIdentifier } from '@/lib/db/queries';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';

// POST /api/tenants/lookup — permite al dueño encontrar su panel ingresando su slug o correo
export async function POST(req: NextRequest) {
  try {
    if (!(await rateLimit(`lookup:${clientIp(req)}`, 15, 10 * 60 * 1000))) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }
    const body = await req.json();
    const identifier = typeof body?.identifier === 'string' ? body.identifier.trim() : '';
    if (!identifier || identifier.length < 2 || identifier.length > 160) {
      return NextResponse.json({ error: 'Ingresa el identificador o correo de tu cuenta.' }, { status: 400 });
    }

    const accounts = await findTenantsByIdentifier(identifier);
    if (accounts.length === 0) {
      return NextResponse.json(
        { error: 'No encontramos una cuenta con ese correo o enlace.' },
        { status: 404 },
      );
    }

    return NextResponse.json({
      slug: accounts[0].slug,
      businessName: accounts[0].businessName,
      accounts,
    });
  } catch (err: unknown) {
    console.error('[API /tenants/lookup]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
