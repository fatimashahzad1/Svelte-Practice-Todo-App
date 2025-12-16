import { fail, redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import * as todosService from '$lib/server/todos';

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

    const todo = todosService.createTodo({
      title: title.trim(),
      description: description ? (description as string).trim() : undefined,
    });

    redirect(303, `/todos/${todo.id}`);
  },
};
