import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { authenticate } from './lib/auth';

export async function middleware(request: NextRequest) {
  // Public paths that don't require authentication
  const publicPaths = ['/api/auth/login', '/api/auth/register'];
  if (publicPaths.includes(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  // Verify authentication for protected routes
  const user = await authenticate(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  // Add user info to request headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('user', JSON.stringify(user));

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    }
  });
}

export const config = {
  matcher: '/api/:path*'
};