import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ locals }) => {
  // This is a double-check since hooks.server.ts already protects the route
  // But it's good to have it here as well for type safety
  if (!locals.user) {
    throw redirect(302, '/auth/login');
  }

  return {
    user: locals.user,
  };
};
