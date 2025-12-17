/**
 * Type guard to check if an error is a SvelteKit redirect
 * SvelteKit's redirect() function throws a Redirect instance
 * that should be re-thrown, not caught as an error.
 *
 * Based on SvelteKit's redirect implementation which throws
 * a Redirect class with status (300-308) and location properties.
 */
export function isRedirect(
  error: unknown
): error is { status: number; location: string } {
  return (
    error !== null &&
    typeof error === 'object' &&
    'status' in error &&
    'location' in error &&
    typeof (error as { status: unknown }).status === 'number' &&
    typeof (error as { location: unknown }).location === 'string' &&
    // Status codes for redirects are 300-308
    (error as { status: number }).status >= 300 &&
    (error as { status: number }).status <= 308
  );
}
