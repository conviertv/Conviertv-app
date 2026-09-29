import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifySessionToken } from '@/lib/auth';

// Proxy middleware Next.js 16 para protección de rutas y guardias de control
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Permitir la página de login de superadmin sin restricción
  if (pathname === '/superadmin/login') {
    return NextResponse.next();
  }

  // 2. Proteger todo lo que empiece con /superadmin
  if (pathname.startsWith('/superadmin')) {
    const session = request.cookies.get('ptv_superadmin');
    const isValid = session ? verifySessionToken(session.value, 'superadmin') : false;
    if (!isValid) {
      const loginUrl = new URL('/superadmin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Encabezado de control de estado ConvierTV
  const response = NextResponse.next();
  response.headers.set('x-conviertv-guard', 'active');
  return response;
}

export const config = {
  matcher: ['/superadmin/:path*', '/admin/:path*', '/tv/:path*'],
};
