/**
 * Application route paths
 * Centralized route configuration for maintainability
 */
export const routes = {
  home: '/',
  todos: {
    list: '/todos',
    create: '/todos/new',
    detail: (id: string) => `/todos/${id}`,
  },
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
  },
} as const;

/**
 * Navigation items configuration
 */
export type NavItem = {
  href: string;
  label: string;
  /**
   * Determines if this nav item should be marked as active.
   * - 'exact': Only active when pathname exactly matches
   * - 'startsWith': Active when pathname starts with the href
   * - Function: Custom logic to determine if active
   */
  active?: 'exact' | 'startsWith' | ((pathname: string) => boolean);
};

export const navItems: NavItem[] = [
  {
    href: routes.home,
    label: 'Home',
    active: 'exact',
  },
  {
    href: routes.todos.list,
    label: 'Todos',
    active: (pathname) =>
      pathname.startsWith(routes.todos.list) &&
      pathname !== routes.todos.create,
  },
  {
    href: routes.todos.create,
    label: 'Create',
    active: 'exact',
  },
];

/**
 * Helper function to determine if a navigation item is active
 */
export function isNavItemActive(
  item: NavItem,
  currentPathname: string
): boolean {
  if (!item.active) {
    return currentPathname === item.href;
  }

  if (item.active === 'exact') {
    return currentPathname === item.href;
  }

  if (item.active === 'startsWith') {
    return currentPathname.startsWith(item.href);
  }

  return item.active(currentPathname);
}
