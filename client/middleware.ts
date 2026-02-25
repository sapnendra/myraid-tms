/**
 * middleware.ts – Next.js Edge Middleware for route protection.
 * Redirects unauthenticated users away from protected routes.
 * Redirects authenticated users away from auth pages.
 *
 * NOTE: We check for the accessToken cookie.  The cookie is HTTP-only so
 * we cannot read its value on the client, but the Edge Middleware CAN read
 * it to decide whether to redirect – this is the recommended Next.js pattern.
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const AUTH_PAGES = ['/login', '/register'];
const PROTECTED_PAGES = ['/dashboard'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get('accessToken')?.value;
  const isAuthenticated = Boolean(accessToken);

  // Protect dashboard routes from unauthenticated access
  if (PROTECTED_PAGES.some((p) => pathname.startsWith(p)) && !isAuthenticated) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('from', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users away from auth pages
  if (AUTH_PAGES.includes(pathname) && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * – _next/static  (static files)
     * – _next/image   (image optimisation)
     * – favicon.ico
     * – public folder assets
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\..*$).*)',
  ],
};
