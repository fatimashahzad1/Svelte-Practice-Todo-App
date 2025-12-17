import { error, fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import { appRouter } from '$lib/server/routers/_app';
import { TRPCError } from '@trpc/server';
import { isRedirect } from '$lib/server/utils';

export const load: PageServerLoad = async (event) => {
  try {
    // Create tRPC caller with event context for protected procedures
    const caller = appRouter.createCaller({ event });
    const todo = await caller.todo.byId({ id: event.params.id });
    return {
      todo,
    };
  } catch (err) {
    error(404, 'Todo not found');
  }
};

export const actions: Actions = {
  update: async (event) => {
    const { params, request } = event;
    const data = await request.formData();
    const title = data.get('title');
    const description = data.get('description');
    const completed = data.get('completed') === 'true';

    // Validation
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return fail(400, {
        error: 'Title is required',
      });
    }

    if (title.trim().length > 200) {
      return fail(400, {
        error: 'Title must be 200 characters or less',
      });
    }

    if (
      description &&
      typeof description === 'string' &&
      description.length > 1000
    ) {
      return fail(400, {
        error: 'Description must be 1000 characters or less',
      });
    }

    try {
      // Create tRPC caller with event context for protected procedures
      const caller = appRouter.createCaller({ event: event as any });
      await caller.todo.update({
        id: params.id,
        title: title.trim(),
        description: description ? (description as string).trim() : undefined,
        completed,
      });

      redirect(303, '/todos');
    } catch (err) {
      // Re-throw redirect errors (SvelteKit uses redirect() by throwing)
      // Redirects must be allowed to propagate to SvelteKit's router
      if (isRedirect(err)) {
        throw err;
      }

      // Handle tRPC NOT_FOUND errors
      if (err instanceof TRPCError) {
        if (err.code === 'NOT_FOUND') {
          return fail(404, {
            error: err.message || 'Todo not found',
          });
        }
        return fail(400, {
          error: err.message || 'Failed to update todo',
        });
      }

      console.error('Error updating todo:', err);
      return fail(500, {
        error: 'Failed to update todo',
      });
    }
  },

  delete: async (event) => {
    try {
      // Create tRPC caller with event context for protected procedures
      const caller = appRouter.createCaller({ event: event as any });
      await caller.todo.delete({ id: event.params.id });
      redirect(303, '/todos');
    } catch (err) {
      // Re-throw redirect errors (SvelteKit uses redirect() by throwing)
      // Redirects must be allowed to propagate to SvelteKit's router
      if (isRedirect(err)) {
        throw err;
      }

      // Handle tRPC NOT_FOUND errors
      if (err instanceof TRPCError) {
        if (err.code === 'NOT_FOUND') {
          return fail(404, {
            error: err.message || 'Todo not found',
          });
        }
        return fail(400, {
          error: err.message || 'Failed to delete todo',
        });
      }

      console.error('Error deleting todo:', err);
      return fail(500, {
        error: 'Failed to delete todo',
      });
    }
  },
};
