import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;
  const role = request.cookies.get('user-role')?.value;
  const { pathname } = request.nextUrl;

  const isAdminRoute = pathname.startsWith('/admin');
  const isUserRoute = pathname.startsWith('/user');

  // Protect admin/user routes — redirect to login if no token
  if ((isAdminRoute || isUserRoute) && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Prevent non-admins from accessing admin routes
  if (isAdminRoute && role !== 'admin') {
    return NextResponse.redirect(new URL('/user', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/user/:path*'],
};
