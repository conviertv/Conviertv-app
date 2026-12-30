export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, safeEqual, SUPERADMIN_SESSION_MAX_AGE } from '@/lib/auth';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';

function isHttps(req: NextRequest): boolean {
  return req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:';
}

// POST /api/auth/superadmin
// body: { password: string }
export async function POST(req: NextRequest) {
  try {
    const superadminPassword = process.env.SUPERADMIN_PASSWORD ?? '';
    if (!rateLimit(`sa-login:${clientIp(req)}`, 5, 15 * 60 * 1000)) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }
    const { password } = await req.json();
    if (!superadminPassword) {
      return NextResponse.json(
        { error: 'SUPERADMIN_PASSWORD no configurada en el servidor' },
        { status: 500 },
      );
    }
    if (typeof password !== 'string' || !safeEqual(password, superadminPassword)) {
      return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
    }

    const token = createSessionToken({ role: 'superadmin' });
    const res = NextResponse.json({ ok: true });
    // Cookie de sesión superadmin — 24 horas
    res.cookies.set('ptv_superadmin', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps(req),
      path: '/',
      maxAge: SUPERADMIN_SESSION_MAX_AGE,
    });
    return res;
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// DELETE /api/auth/superadmin → logout
export async function DELETE(req: NextRequest) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('ptv_superadmin', '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps(req),
    path: '/',
    maxAge: 0,
  });
  return res;
}
