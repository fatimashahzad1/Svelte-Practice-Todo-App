import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import {
  clearAuthCookies,
  getRefreshTokenFromCookie,
} from '$lib/server/auth/cookies';
import { deleteRefreshToken } from '$lib/server/auth/jwt';

export const actions: Actions = {
  default: async (event) => {
    // Get refresh token and delete it from database
    const refreshToken = getRefreshTokenFromCookie(event);
    if (refreshToken) {
      await deleteRefreshToken(refreshToken);
    }

    // Clear cookies
    clearAuthCookies(event);

    // Redirect to home
    throw redirect(303, '/');
  },
};
