import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { appRouter } from '$lib/server/routers/_app';
import { TRPCError } from '@trpc/server';

export const actions: Actions = {
  login: async (event) => {
    const data = await event.request.formData();
    const email = data.get('email');
    const password = data.get('password');

    // Validation
    if (!email || typeof email !== 'string') {
      return fail(400, {
        email,
        error: 'Email is required',
      });
    }

    if (!password || typeof password !== 'string') {
      return fail(400, {
        email,
        error: 'Password is required',
      });
    }

    try {
      // Create tRPC caller with event context
      const caller = appRouter.createCaller({ event: event as any });

      // Call login procedure
      await caller.auth.login({
        email,
        password,
      });

      // Redirect to todos on success
      throw redirect(303, '/todos');
    } catch (err) {
      // Re-throw redirect errors
      if (
        err &&
        typeof err === 'object' &&
        'status' in err &&
        'location' in err
      ) {
        throw err;
      }

      // Handle tRPC errors
      if (err instanceof TRPCError) {
        return fail(400, {
          email,
          error: err.message || 'Login failed',
        });
      }

      // Handle other errors
      console.error('Error during login:', err);
      const errorMessage =
        err instanceof Error ? err.message : 'An error occurred during login';
      return fail(500, {
        email,
        error: errorMessage,
      });
    }
  },
};
