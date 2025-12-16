import type { PageServerLoad } from './$types';
import * as todosService from '$lib/server/todos';

export const load: PageServerLoad = async () => {
  const todos = todosService.getAllTodos();
  return {
    todos,
  };
};
