import { z } from "zod";
const params = z.object({ id: z.string().uuid() });
const limit = z.coerce
  .number()
  .positive()
  .max(999_999_999.99)
  .transform((n) => n.toFixed(2));
export const createSchema = z.object({
  body: z.object({ categoryId: z.string().uuid(), monthlyLimit: limit }),
});
export const updateSchema = z.object({
  params,
  body: z.object({ monthlyLimit: limit }).strict(),
});
export const idSchema = z.object({ params });
export const listSchema = z.object({
  query: z.object({
    month: z
      .string()
      .regex(/^\d{4}-(0[1-9]|1[0-2])$/)
      .optional(),
  }),
});
