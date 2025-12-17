import { appRouter } from '../server/routers/_app';

/**
 * Create a server-side caller for tRPC
 * This allows direct calls to tRPC procedures without HTTP overhead
 * In tRPC v11, we use createCaller directly on the router
 */
export const trpcServer = appRouter.createCaller({});
