import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import * as todosService from '$lib/server/todos';
import type { UpdateTodoInput } from '$lib/server/types';

/**
 * GET /api/todos/[id]
 * Returns a single todo by ID
 */
export const GET: RequestHandler = async ({ params }) => {
  try {
    const todo = todosService.getTodoById(params.id);

    if (!todo) {
      error(404, 'Todo not found');
    }

    return json(todo);
  } catch (err) {
    if (err && typeof err === 'object' && 'status' in err) {
      throw err; // Re-throw SvelteKit errors
    }
    console.error('Error fetching todo:', err);
    error(500, 'Failed to fetch todo');
  }
};

/**
 * PUT /api/todos/[id]
 * Updates an existing todo
 */
export const PUT: RequestHandler = async ({ params, request }) => {
  try {
    const data = (await request.json()) as UpdateTodoInput;

    // Validation
    if (data.title !== undefined) {
      if (typeof data.title !== 'string' || data.title.trim().length === 0) {
        error(400, 'Title must be a non-empty string');
      }
      if (data.title.trim().length > 200) {
        error(400, 'Title must be 200 characters or less');
      }
    }

    if (
      data.description !== undefined &&
      typeof data.description === 'string' &&
      data.description.length > 1000
    ) {
      error(400, 'Description must be 1000 characters or less');
    }

    if (data.completed !== undefined && typeof data.completed !== 'boolean') {
      error(400, 'Completed must be a boolean');
    }

    const todo = todosService.updateTodo(params.id, data);

    if (!todo) {
      error(404, 'Todo not found');
    }

    return json(todo);
  } catch (err) {
    if (err && typeof err === 'object' && 'status' in err) {
      throw err; // Re-throw SvelteKit errors
    }
    console.error('Error updating todo:', err);
    error(500, 'Failed to update todo');
  }
};

/**
 * DELETE /api/todos/[id]
 * Deletes a todo
 */
export const DELETE: RequestHandler = async ({ params }) => {
  try {
    const deleted = todosService.deleteTodo(params.id);

    if (!deleted) {
      error(404, 'Todo not found');
    }

    return json({ success: true, id: params.id });
  } catch (err) {
    if (err && typeof err === 'object' && 'status' in err) {
      throw err; // Re-throw SvelteKit errors
    }
    console.error('Error deleting todo:', err);
    error(500, 'Failed to delete todo');
  }
};
