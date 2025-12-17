import { fetchRequestHandler } from '@trpc/server/adapters/fetch';
import { appRouter } from '$lib/server/routers/_app';
import type { RequestHandler } from './$types';

const handler: RequestHandler = async (event) => {
  return fetchRequestHandler({
    endpoint: '/api/trpc',
    req: event.request,
    router: appRouter,
    createContext: () => ({}),
  });
};

export const GET = handler;
export const POST = handler;
