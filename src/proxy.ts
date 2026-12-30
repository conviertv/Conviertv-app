import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken, SUPERADMIN_SESSION_MAX_AGE } from '@/lib/auth';

// Proxy middleware Next.js 16: protege las páginas de superadmin.
// La autorización de /api/* se valida dentro de cada handler (src/lib/api-auth.ts).
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Permitir la página de login de superadmin sin restricción
  if (pathname === '/superadmin/login') {
    return NextResponse.next();
  }

  // 2. Proteger todo lo que empiece con /superadmin
  if (pathname.startsWith('/superadmin')) {
    const session = request.cookies.get('ptv_superadmin');
    const isValid = session
      ? verifySessionToken(session.value, 'superadmin', undefined, SUPERADMIN_SESSION_MAX_AGE)
      : false;
    if (!isValid) {
      const loginUrl = new URL('/superadmin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/superadmin/:path*'],
};
