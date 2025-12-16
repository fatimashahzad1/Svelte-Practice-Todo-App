import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as todosService from '$lib/server/todos';
import type { CreateTodoInput } from '$lib/server/types';

/**
 * GET /api/todos
 * Returns all todos
 */
export const GET: RequestHandler = async () => {
  try {
    const todos = todosService.getAllTodos();
    return json(todos);
  } catch (err) {
    console.error('Error fetching todos:', err);
    error(500, 'Failed to fetch todos');
  }
};

/**
 * POST /api/todos
 * Creates a new todo
 */
export const POST: RequestHandler = async ({ request }) => {
  try {
    const data = (await request.json()) as CreateTodoInput;

    // Validation
    if (
      !data.title ||
      typeof data.title !== 'string' ||
      data.title.trim().length === 0
    ) {
      error(400, 'Title is required and must be a non-empty string');
    }

    if (data.title.trim().length > 200) {
      error(400, 'Title must be 200 characters or less');
    }

    if (
      data.description &&
      typeof data.description === 'string' &&
      data.description.length > 1000
    ) {
      error(400, 'Description must be 1000 characters or less');
    }

    const todo = todosService.createTodo({
      title: data.title,
      description: data.description,
    });

    return json(todo, { status: 201 });
  } catch (err) {
    if (err && typeof err === 'object' && 'status' in err) {
      throw err; // Re-throw SvelteKit errors
    }
    console.error('Error creating todo:', err);
    error(500, 'Failed to create todo');
  }
};
