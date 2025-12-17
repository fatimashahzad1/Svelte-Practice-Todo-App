import type { PageServerLoad } from './$types';
import { trpcServer } from '$lib/trpc/server';

export const load: PageServerLoad = async () => {
  const todos = await trpcServer.todo.list();
  return {
    todos,
  };
};
