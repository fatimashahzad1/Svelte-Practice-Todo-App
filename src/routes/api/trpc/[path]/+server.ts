import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '$lib/server/routers/_app';
import type { RequestHandler } from './$types';
import type { Context } from '$lib/server/trpc';

const handler: RequestHandler = async (event) => {
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: event.request,
    router: appRouter,
    createContext: (): Context => ({
      event,
    }),
  });
};

export const GET = handler;
export const POST = handler;
