import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { db } from '../db';
import { TRPCError } from '@trpc/server';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  deleteRefreshToken,
} from '../auth/jwt';
import { hashPassword, verifyPassword } from '../auth/password';
import {
  setAccessTokenCookie,
  setRefreshTokenCookie,
  getRefreshTokenFromCookie,
  clearAuthCookies,
} from '../auth/cookies';
import type { RequestEvent } from '@sveltejs/kit';

// Helper to get event from context
function getEventFromContext(ctx: any): RequestEvent {
  if (!ctx.event) {
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Request event not available in context',
    });
  }
  return ctx.event;
}

export const authRouter = router({
  /**
   * Register a new user
   */
  register: publicProcedure
    .input(
      z.object({
        email: z.string().email('Invalid email address'),
        password: z
          .string()
          .min(8, 'Password must be at least 8 characters')
          .max(100, 'Password must be less than 100 characters'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      // Check if user already exists
      let existingUser;
      try {
        existingUser = await db.user.findUnique({
          where: { email: email.toLowerCase() },
        });
      } catch (error: any) {
        // Handle case where Prisma client is stale (user model not available)
        if (
          error?.message?.includes('findUnique') ||
          error?.message?.includes('user') ||
          error?.message?.includes('Cannot read properties')
        ) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message:
              'Database client not properly initialized. Please restart your dev server. Run: npx prisma generate, then restart the dev server.',
          });
        }
        throw error;
      }

      if (existingUser) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'User with this email already exists',
        });
      }

      // Hash password
      const passwordHash = await hashPassword(password);

      // Create user
      let user;
      try {
        user = await db.user.create({
          data: {
            email: email.toLowerCase(),
            passwordHash,
          },
          select: {
            id: true,
            email: true,
            createdAt: true,
          },
        });
      } catch (error: any) {
        // Handle case where Prisma client is stale (user model not available)
        if (
          error?.message?.includes('create') ||
          error?.message?.includes('user')
        ) {
          throw new TRPCError({
            code: 'INTERNAL_SERVER_ERROR',
            message:
              'Database client not properly initialized. Please restart your dev server. The Prisma client needs to be regenerated after schema changes.',
          });
        }
        throw error;
      }

      // Generate tokens
      const accessToken = await generateAccessToken(user.id);
      const refreshToken = await generateRefreshToken(user.id);

      // Set cookies if event is available
      if (ctx.event) {
        const event = getEventFromContext(ctx);
        setAccessTokenCookie(event, accessToken);
        setRefreshTokenCookie(event, refreshToken);
      }

      return {
        user,
        accessToken,
        refreshToken,
      };
    }),

  /**
   * Login user
   */
  login: publicProcedure
    .input(
      z.object({
        email: z.string().email('Invalid email address'),
        password: z.string().min(1, 'Password is required'),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { email, password } = input;

      // Find user
      const user = await db.user.findUnique({
        where: { email: email.toLowerCase() },
        select: {
          id: true,
          email: true,
          passwordHash: true,
        },
      });

      if (!user) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      // Verify password
      const isValid = await verifyPassword(password, user.passwordHash);
      if (!isValid) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid email or password',
        });
      }

      // Generate tokens
      const accessToken = await generateAccessToken(user.id);
      const refreshToken = await generateRefreshToken(user.id);

      // Set cookies if event is available
      if (ctx.event) {
        const event = getEventFromContext(ctx);
        setAccessTokenCookie(event, accessToken);
        setRefreshTokenCookie(event, refreshToken);
      }

      return {
        user: {
          id: user.id,
          email: user.email,
        },
        accessToken,
        refreshToken,
      };
    }),

  /**
   * Logout user
   */
  logout: publicProcedure.mutation(async ({ ctx }) => {
    if (ctx.event) {
      const event = getEventFromContext(ctx);
      const refreshToken = getRefreshTokenFromCookie(event);

      if (refreshToken) {
        await deleteRefreshToken(refreshToken);
      }

      clearAuthCookies(event);
    }

    return { success: true };
  }),

  /**
   * Refresh access token using refresh token
   */
  refresh: publicProcedure.mutation(async ({ ctx }) => {
    if (!ctx.event) {
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Request event not available',
      });
    }

    const event = getEventFromContext(ctx);
    const refreshToken = getRefreshTokenFromCookie(event);

    if (!refreshToken) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'No refresh token provided',
      });
    }

    // Verify refresh token
    const payload = await verifyRefreshToken(refreshToken);
    if (!payload) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
        message: 'Invalid or expired refresh token',
      });
    }

    // Generate new access token
    const accessToken = await generateAccessToken(payload.userId);

    // Set new access token cookie
    setAccessTokenCookie(event, accessToken);

    return { accessToken };
  }),

  /**
   * Get current authenticated user
   */
  me: publicProcedure.query(async ({ ctx }) => {
    if (!ctx.user) {
      return null;
    }

    const user = await db.user.findUnique({
      where: { id: ctx.user.userId },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    });

    return user;
  }),
});
