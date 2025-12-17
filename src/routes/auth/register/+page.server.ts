import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { appRouter } from '$lib/server/routers/_app';
import { TRPCError } from '@trpc/server';

export const actions: Actions = {
  register: async (event) => {
    const data = await event.request.formData();
    const email = data.get('email');
    const password = data.get('password');
    const confirmPassword = data.get('confirmPassword');

    // Validation
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return fail(400, {
        email,
        error: 'Valid email is required',
      });
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return fail(400, {
        email,
        error: 'Password must be at least 8 characters',
      });
    }

    if (password !== confirmPassword) {
      return fail(400, {
        email,
        error: 'Passwords do not match',
      });
    }

    try {
      // Create tRPC caller with event context
      const caller = appRouter.createCaller({ event: event as any });

      // Call register procedure
      await caller.auth.register({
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
          error: err.message || 'Registration failed',
        });
      }

      // Handle other errors
      console.error('Error during registration:', err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'An error occurred during registration';
      return fail(500, {
        email,
        error: errorMessage,
      });
    }
  },
};
