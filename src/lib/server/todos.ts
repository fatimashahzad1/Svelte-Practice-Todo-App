import type { Todo, CreateTodoInput, UpdateTodoInput } from './types';

// In-memory storage - will be replaced with Prisma in the future
const todos = new Map<string, Todo>();

// Initialize with some sample data for development
if (todos.size === 0) {
  const sampleTodos: Todo[] = [
    {
      id: crypto.randomUUID(),
      title: 'Welcome to Todo App',
      description: 'This is a sample todo item. You can edit or delete it.',
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: crypto.randomUUID(),
      title: 'Learn SvelteKit',
      description: 'Explore the features of SvelteKit framework',
      completed: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  sampleTodos.forEach((todo) => todos.set(todo.id, todo));
}

/**
 * Get all todos
 * Future: Replace with Prisma query
 */
export function getAllTodos(): Todo[] {
  return Array.from(todos.values()).sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

/**
 * Get a single todo by ID
 * Future: Replace with Prisma query
 */
export function getTodoById(id: string): Todo | null {
  return todos.get(id) || null;
}

/**
 * Create a new todo
 * Future: Replace with Prisma create
 */
export function createTodo(input: CreateTodoInput): Todo {
  const now = new Date();
  const todo: Todo = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    description: input.description?.trim() || '',
    completed: false,
    createdAt: now,
    updatedAt: now,
  };

  todos.set(todo.id, todo);
  return todo;
}

/**
 * Update an existing todo
 * Future: Replace with Prisma update
 */
export function updateTodo(id: string, input: UpdateTodoInput): Todo | null {
  const existing = todos.get(id);
  if (!existing) {
    return null;
  }

  const updated: Todo = {
    ...existing,
    ...(input.title !== undefined && { title: input.title.trim() }),
    ...(input.description !== undefined && {
      description: input.description.trim(),
    }),
    ...(input.completed !== undefined && { completed: input.completed }),
    updatedAt: new Date(),
  };

  todos.set(id, updated);
  return updated;
}

/**
 * Delete a todo
 * Future: Replace with Prisma delete
 */
export function deleteTodo(id: string): boolean {
  return todos.delete(id);
}
