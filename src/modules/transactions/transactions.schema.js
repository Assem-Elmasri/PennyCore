import { z } from 'zod';

const params = z.object({ id: z.string().uuid() });
const money = z.coerce.number().positive().max(999_999_999.99).transform((n) => n.toFixed(2));
const fields = z.object({
    type: z.enum(['INCOME', 'EXPENSE']),
    amount: money,
    categoryId: z.string().uuid(),
    date: z.coerce.date(),
    note: z.string().max(255).optional(),
});

export const createSchema = z.object({ body: fields });

export const updateSchema = z.object({ params, body: fields.partial().strict() });

export const idSchema = z.object({ params });

export const listSchema = z.object({
        query: z.object({
        page: z.coerce.number().int().min(1).default(1),
        limit: z.coerce.number().int().min(1).max(100).default(20),
        type: z.enum(['INCOME', 'EXPENSE']).optional(),
        categoryId: z.string().uuid().optional(),
        from: z.coerce.date().optional(),
        to: z.coerce.date().optional(),
        sort: z.enum(['date', '-date', 'amount', '-amount']).default('-date'),
    }),
});
