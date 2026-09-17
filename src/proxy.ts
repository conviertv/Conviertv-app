import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Protege únicamente /superadmin (excepto /superadmin/login)
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Permitir la página de login sin restricción
  if (pathname === '/superadmin/login') {
    return NextResponse.next();
  }

  // Proteger todo lo que empiece con /superadmin
  if (pathname.startsWith('/superadmin')) {
    const session = request.cookies.get('ptv_superadmin');
    if (!session || session.value !== 'ok') {
      const loginUrl = new URL('/superadmin/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/superadmin/:path*'],
};
