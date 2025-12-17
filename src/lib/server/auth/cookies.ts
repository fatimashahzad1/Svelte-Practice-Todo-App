import type { RequestEvent } from '@sveltejs/kit';

const ACCESS_TOKEN_COOKIE = 'access_token';
const REFRESH_TOKEN_COOKIE = 'refresh_token';

// Cookie options for production (secure, httpOnly, sameSite)
const getCookieOptions = (maxAge: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  path: '/',
  maxAge,
});

/**
 * Set access token cookie
 */
export function setAccessTokenCookie(event: RequestEvent, token: string): void {
  // 15 minutes in seconds
  const maxAge = 15 * 60;
  event.cookies.set(ACCESS_TOKEN_COOKIE, token, getCookieOptions(maxAge));
}

/**
 * Set refresh token cookie
 */
export function setRefreshTokenCookie(
  event: RequestEvent,
  token: string
): void {
  // 7 days in seconds
  const maxAge = 7 * 24 * 60 * 60;
  event.cookies.set(REFRESH_TOKEN_COOKIE, token, getCookieOptions(maxAge));
}

/**
 * Clear both authentication cookies
 */
export function clearAuthCookies(event: RequestEvent): void {
  event.cookies.delete(ACCESS_TOKEN_COOKIE, { path: '/' });
  event.cookies.delete(REFRESH_TOKEN_COOKIE, { path: '/' });
}

/**
 * Get access token from cookie
 */
export function getAccessTokenFromCookie(event: RequestEvent): string | null {
  return event.cookies.get(ACCESS_TOKEN_COOKIE) || null;
}

/**
 * Get refresh token from cookie
 */
export function getRefreshTokenFromCookie(event: RequestEvent): string | null {
  return event.cookies.get(REFRESH_TOKEN_COOKIE) || null;
}
