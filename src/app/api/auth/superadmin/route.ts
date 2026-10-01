export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken } from '@/lib/auth';

const SUPERADMIN_PASSWORD = process.env.SUPERADMIN_PASSWORD ?? '';

// POST /api/auth/superadmin
// body: { password: string }
export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();
    if (!SUPERADMIN_PASSWORD) {
      return NextResponse.json(
        { error: 'SUPERADMIN_PASSWORD no configurada en el servidor' },
        { status: 500 },
      );
    }
    if (password !== SUPERADMIN_PASSWORD) {
      return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
    }

    const token = createSessionToken({ role: 'superadmin' });
    const res = NextResponse.json({ ok: true });
    // Cookie de sesión superadmin — 24 horas
    res.cookies.set('ptv_superadmin', token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// DELETE /api/auth/superadmin → logout
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('ptv_superadmin', '', {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
  return res;
}
