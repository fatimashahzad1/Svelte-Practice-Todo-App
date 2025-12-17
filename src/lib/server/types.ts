// Re-export Prisma types for convenience
export type { Todo } from '@prisma/client';

// Keep these for backward compatibility if needed elsewhere
export interface CreateTodoInput {
  title: string;
  description?: string;
}

export interface UpdateTodoInput {
  title?: string;
  description?: string;
  completed?: boolean;
}
