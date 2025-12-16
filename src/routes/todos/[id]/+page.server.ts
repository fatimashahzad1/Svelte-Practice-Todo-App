import { error, fail, redirect } from '@sveltejs/kit';
import type { PageServerLoad, Actions } from './$types';
import * as todosService from '$lib/server/todos';

export const load: PageServerLoad = async ({ params }) => {
  const todo = todosService.getTodoById(params.id);

  if (!todo) {
    error(404, 'Todo not found');
  }

  return {
    todo,
  };
};

export const actions: Actions = {
  update: async ({ params, request }) => {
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

    const updated = todosService.updateTodo(params.id, {
      title: title.trim(),
      description: description ? (description as string).trim() : undefined,
      completed,
    });

    if (!updated) {
      return fail(404, {
        error: 'Todo not found',
      });
    }

    redirect(303, '/todos');
  },

  delete: async ({ params }) => {
    const deleted = todosService.deleteTodo(params.id);

    if (!deleted) {
      return fail(404, {
        error: 'Todo not found',
      });
    }

    redirect(303, '/todos');
  },
};
