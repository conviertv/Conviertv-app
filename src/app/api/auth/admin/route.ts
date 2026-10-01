export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { verifyAdminPin } from '@/lib/db/queries';
import { createSessionToken, verifySessionToken } from '@/lib/auth';

// POST /api/auth/admin
// body: { slug: string; pin: string }
// Responde con cookie de sesión httpOnly si el PIN es correcto
export async function POST(req: NextRequest) {
  try {
    const { slug, pin } = await req.json();
    if (!slug || !pin || pin.length !== 6) {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 });
    }

    const result = await verifyAdminPin(slug, pin);
    if (!result) {
      return NextResponse.json({ error: 'PIN incorrecto' }, { status: 401 });
    }

    const token = createSessionToken({ role: 'admin', slug });
    const res = NextResponse.json({ ok: true });
    // Cookie de sesión admin por slug — 7 días
    res.cookies.set(`ptv_admin_${slug}`, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// HEAD /api/auth/admin?slug=xxx → 200 si sesión activa y firma válida, 401 si no
export async function HEAD(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  if (!slug) return new Response(null, { status: 400 });
  const session = req.cookies.get(`ptv_admin_${slug}`);
  if (session && verifySessionToken(session.value, 'admin', slug)) {
    return new Response(null, { status: 200 });
  }
  return new Response(null, { status: 401 });
}

// DELETE /api/auth/admin?slug=xxx  → logout
export async function DELETE(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  if (!slug) return NextResponse.json({ error: 'slug requerido' }, { status: 400 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(`ptv_admin_${slug}`, '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
