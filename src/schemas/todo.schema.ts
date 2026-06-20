import { z } from 'zod';

const priorityEnum = z.enum(['low', 'medium', 'high']);

export const createTodoSchema = z.object({
  body: z.object({
    // trim() runs before min() so whitespace-only strings are correctly rejected
    title: z
      .string({ error: 'title is required' })
      .trim()
      .min(1, 'title cannot be empty')
      .max(200, 'title cannot exceed 200 characters'),
    description: z.string().trim().max(1000, 'description cannot exceed 1000 characters').optional(),
    priority: priorityEnum.default('medium'),
  }),
});

export const updateTodoSchema = z.object({
  params: z.object({ id: z.string().uuid('invalid todo id') }),
  body: z.object({
    title: z
      .string({ error: 'title is required' })
      .trim()
      .min(1, 'title cannot be empty')
      .max(200, 'title cannot exceed 200 characters'),
    description: z.string().trim().max(1000, 'description cannot exceed 1000 characters').optional(),
    priority: priorityEnum,
    completed: z.boolean({ error: 'completed is required' }),
  }),
});

export const patchTodoStatusSchema = z.object({
  params: z.object({ id: z.string().uuid('invalid todo id') }),
  body: z.object({
    completed: z.boolean({ error: 'completed is required' }),
  }),
});

export const todoIdSchema = z.object({
  params: z.object({ id: z.string().uuid('invalid todo id') }),
});

export const todoQuerySchema = z.object({
  query: z.object({
    status: z.enum(['completed', 'active']).optional(),
    priority: priorityEnum.optional(),
  }),
});

export type CreateTodoSchema = z.infer<typeof createTodoSchema>;
export type UpdateTodoSchema = z.infer<typeof updateTodoSchema>;
export type PatchTodoStatusSchema = z.infer<typeof patchTodoStatusSchema>;
export type TodoQuerySchema = z.infer<typeof todoQuerySchema>;
