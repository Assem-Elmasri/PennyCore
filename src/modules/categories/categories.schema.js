import { z } from 'zod'

const body = z.object({
    name: z.string().min(1).max(50),
    type: z.enum(['INCOME', 'EXPENSE']),
    color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

const params = z.object({ id: z.string().uuid() });
export const createSchema = z.object({ body });
export const updateSchema = z.object({ params, body: body.partial().strict() });
export const idSchema = z.object({ params });
