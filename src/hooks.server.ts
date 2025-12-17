import { redirect } from '@sveltejs/kit';
import type { Handle } from '@sveltejs/kit';
import {
  verifyAccessToken,
  verifyRefreshToken,
  generateAccessToken,
} from '$lib/server/auth/jwt';
import {
  getAccessTokenFromCookie,
  getRefreshTokenFromCookie,
  setAccessTokenCookie,
} from '$lib/server/auth/cookies';

/**
 * Protected routes that require authentication
 */
const protectedRoutes = ['/todos'];

/**
 * Check if a route is protected
 */
function isProtectedRoute(pathname: string): boolean {
  return protectedRoutes.some((route) => pathname.startsWith(route));
}

export const handle: Handle = async ({ event, resolve }) => {
  const { pathname } = event.url;

  // Skip authentication for API routes and auth pages
  if (
    pathname.startsWith('/api/') ||
    pathname.startsWith('/auth/') ||
    pathname === '/'
  ) {
    return resolve(event);
  }

  // Get tokens from cookies
  const accessToken = getAccessTokenFromCookie(event);
  const refreshToken = getRefreshTokenFromCookie(event);

  let user: { userId: string } | null = null;

  // Try to verify access token
  if (accessToken) {
    const payload = await verifyAccessToken(accessToken);
    if (payload) {
      user = { userId: payload.userId };
    }
  }

  // If access token is invalid/expired, try refresh token
  if (!user && refreshToken) {
    const payload = await verifyRefreshToken(refreshToken);
    if (payload) {
      user = { userId: payload.userId };
      // Generate new access token
      const newAccessToken = await generateAccessToken(payload.userId);
      setAccessTokenCookie(event, newAccessToken);
    }
  }

  // Attach user to locals
  event.locals.user = user;

  // Protect routes
  if (isProtectedRoute(pathname)) {
    if (!user) {
      // Redirect to login if not authenticated
      throw redirect(302, '/auth/login');
    }
  }

  return resolve(event);
};
