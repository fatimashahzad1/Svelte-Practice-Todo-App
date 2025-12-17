import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { trpcServer } from '$lib/trpc/server';
import { TRPCError } from '@trpc/server';
import { isRedirect } from '$lib/server/utils';

export const actions: Actions = {
  create: async ({ request }) => {
    const data = await request.formData();
    const title = data.get('title');
    const description = data.get('description');

    // Validation
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return fail(400, {
        title,
        description,
        error: 'Title is required',
      });
    }

    if (title.trim().length > 200) {
      return fail(400, {
        title,
        description,
        error: 'Title must be 200 characters or less',
      });
    }

    if (
      description &&
      typeof description === 'string' &&
      description.length > 1000
    ) {
      return fail(400, {
        title,
        description,
        error: 'Description must be 1000 characters or less',
      });
    }

    try {
      const todo = await trpcServer.todo.create({
        title: title.trim(),
        description: description ? (description as string).trim() : undefined,
      });

      redirect(303, `/todos/${todo.id}`);
    } catch (err) {
      // Re-throw redirect errors (SvelteKit uses redirect() by throwing)
      // Redirects must be allowed to propagate to SvelteKit's router
      if (isRedirect(err)) {
        throw err;
      }

      // Handle tRPC errors
      if (err instanceof TRPCError) {
        return fail(400, {
          title,
          description,
          error: err.message || 'Failed to create todo',
        });
      }

      console.error('Error creating todo:', err);
      return fail(500, {
        title,
        description,
        error: 'Failed to create todo',
      });
    }
  },
};
