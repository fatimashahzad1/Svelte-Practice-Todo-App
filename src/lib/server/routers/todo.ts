import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';
import { db } from '../db';
import { TRPCError } from '@trpc/server';

export const todoRouter = router({
  /**
   * Get all todos for the authenticated user
   */
  list: protectedProcedure.query(async ({ ctx }) => {
    const todos = await db.todo.findMany({
      where: {
        userId: ctx.user.userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    return todos;
  }),

  /**
   * Get a single todo by ID (only if it belongs to the user)
   */
  byId: protectedProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input, ctx }) => {
      const todo = await db.todo.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.userId,
        },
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
   * Create a new todo for the authenticated user
   */
  create: protectedProcedure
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
    .mutation(async ({ input, ctx }) => {
      const todo = await db.todo.create({
        data: {
          title: input.title.trim(),
          description: input.description?.trim() || null,
          userId: ctx.user.userId,
        },
      });
      return todo;
    }),

  /**
   * Update an existing todo (only if it belongs to the user)
   */
  update: protectedProcedure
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
    .mutation(async ({ input, ctx }) => {
      const { id, ...data } = input;

      // Check if todo exists and belongs to user
      const existing = await db.todo.findFirst({
        where: {
          id,
          userId: ctx.user.userId,
        },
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
   * Delete a todo (only if it belongs to the user)
   */
  delete: protectedProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const existing = await db.todo.findFirst({
        where: {
          id: input.id,
          userId: ctx.user.userId,
        },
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
