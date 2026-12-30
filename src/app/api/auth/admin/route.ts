export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminPin } from '@/lib/db/queries';
import { createSessionToken, verifySessionToken, isValidSlug, ADMIN_SESSION_MAX_AGE } from '@/lib/auth';
import { rateLimit, clientIp, TOO_MANY } from '@/lib/rate-limit';

function isHttps(req: NextRequest): boolean {
  return req.headers.get('x-forwarded-proto') === 'https' || req.nextUrl.protocol === 'https:';
}

// POST /api/auth/admin
// body: { slug: string; pin: string }
// Responde con cookie de sesión httpOnly si el PIN es correcto
export async function POST(req: NextRequest) {
  try {
    const { slug, pin } = await req.json();
    if (typeof slug !== 'string' || !isValidSlug(slug) || typeof pin !== 'string' || !/^\d{6}$/.test(pin)) {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
    }

    // Anti fuerza bruta: 5 intentos / 15 min por IP+negocio y 20 / 15 min por negocio
    const ip = clientIp(req);
    if (!rateLimit(`login:${ip}:${slug}`, 5, 15 * 60 * 1000) || !rateLimit(`login:${slug}`, 20, 15 * 60 * 1000)) {
      return NextResponse.json(TOO_MANY, { status: 429 });
    }

    const result = await verifyAdminPin(slug, pin);
    if (!result) {
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }

    const token = createSessionToken({ role: 'admin', slug });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(`ptv_admin_${slug}`, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: isHttps(req),
      path: '/',
      maxAge: ADMIN_SESSION_MAX_AGE,
    });
    return res;
  } catch (err: unknown) {
    console.error('[API]', err);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}

// HEAD /api/auth/admin?slug=xxx → 200 si sesión activa y firma válida, 401 si no
export async function HEAD(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  if (!slug || !isValidSlug(slug)) return new Response(null, { status: 400 });
  const session = req.cookies.get(`ptv_admin_${slug}`);
  if (session && verifySessionToken(session.value, 'admin', slug)) {
    return new Response(null, { status: 200 });
  }
  return new Response(null, { status: 401 });
}

// DELETE /api/auth/admin?slug=xxx  → logout
export async function DELETE(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  if (!slug || !isValidSlug(slug)) return NextResponse.json({ error: 'slug inválido' }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(`ptv_admin_${slug}`, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps(req),
    path: '/',
    maxAge: 0,
  });
  return res;
}
