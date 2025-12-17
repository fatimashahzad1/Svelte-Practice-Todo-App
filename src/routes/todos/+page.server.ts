import type { PageServerLoad } from './$types';
import { appRouter } from '$lib/server/routers/_app';

export const load: PageServerLoad = async (event) => {
  // Create tRPC caller with event context for protected procedures
  const caller = appRouter.createCaller({ event });
  const todos = await caller.todo.list();
  return {
    todos,
  };
};
