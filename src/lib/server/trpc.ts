import { initTRPC, TRPCError } from '@trpc/server';
import superjson from 'superjson';
import { verifyAccessToken } from './auth/jwt';
import type { RequestEvent } from '@sveltejs/kit';

/**
 * Context type for tRPC
 */
export interface Context {
  event?: RequestEvent;
  user?: { userId: string };
}

/**
 * Initialization of tRPC backend
 * Should be done only once per backend!
 */
const t = initTRPC.context<Context>().create({
  transformer: superjson,
});

/**
 * Export reusable router and procedure helpers
 * that can be used throughout the router
 */
export const router = t.router;
export const publicProcedure = t.procedure;

/**
 * Protected procedure that requires authentication
 */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  if (!ctx.event) {
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Request event not available',
    });
  }

  // Get access token from cookie
  const { getAccessTokenFromCookie } = await import('./auth/cookies');
  const accessToken = getAccessTokenFromCookie(ctx.event);

  if (!accessToken) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'No access token provided',
    });
  }

  // Verify access token
  const payload = await verifyAccessToken(accessToken);
  if (!payload) {
    throw new TRPCError({
      code: 'UNAUTHORIZED',
      message: 'Invalid or expired access token',
    });
  }

  // Add user to context
  return next({
    ctx: {
      ...ctx,
      user: { userId: payload.userId },
    },
  });
});
