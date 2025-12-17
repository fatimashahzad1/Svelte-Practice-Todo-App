import { z } from 'zod';
import { router, publicProcedure } from '../trpc';
import { db } from '../db';
import { TRPCError } from '@trpc/server';

export const todoRouter = router({
  /**
   * Get all todos
   */
  list: publicProcedure.query(async () => {
    const todos = await db.todo.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });
    return todos;
  }),

  /**
   * Get a single todo by ID
   */
  byId: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const todo = await db.todo.findUnique({
        where: { id: input.id },
      });

      if (!todo) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found',
        });
      }

      return todo;
    }),

  /**
   * Create a new todo
   */
  create: publicProcedure
    .input(
      z.object({
        title: z
          .string()
          .min(1, 'Title is required')
          .max(200, 'Title must be 200 characters or less'),
        description: z
          .string()
          .max(1000, 'Description must be 1000 characters or less')
          .optional(),
      })
    )
    .mutation(async ({ input }) => {
      const todo = await db.todo.create({
        data: {
          title: input.title.trim(),
          description: input.description?.trim() || null,
        },
      });
      return todo;
    }),

  /**
   * Update an existing todo
   */
  update: publicProcedure
    .input(
      z.object({
        id: z.string(),
        title: z
          .string()
          .min(1, 'Title is required')
          .max(200, 'Title must be 200 characters or less')
          .optional(),
        description: z
          .string()
          .max(1000, 'Description must be 1000 characters or less')
          .optional(),
        completed: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const { id, ...data } = input;

      // Check if todo exists
      const existing = await db.todo.findUnique({
        where: { id },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found',
        });
      }

      const todo = await db.todo.update({
        where: { id },
        data: {
          ...(data.title !== undefined && { title: data.title.trim() }),
          ...(data.description !== undefined && {
            description: data.description.trim() || null,
          }),
          ...(data.completed !== undefined && { completed: data.completed }),
        },
      });

      return todo;
    }),

  /**
   * Delete a todo
   */
  delete: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      const existing = await db.todo.findUnique({
        where: { id: input.id },
      });

      if (!existing) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Todo not found',
        });
      }

      await db.todo.delete({
        where: { id: input.id },
      });

      return { success: true, id: input.id };
    }),
});
