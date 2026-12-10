import { z } from "zod";
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/);
export const monthSchema = z.object({
  query: z.object({ month: month.optional() }),
});
export const trendsSchema = z.object({
  query: z.object({
    months: z.coerce.number().int().min(1).max(24).default(6),
  }),
});
export const exportSchema = z.object({
  query: z.object({
    format: z.enum(["csv"]).default("csv"),
    from: z.coerce.date().optional(),
    to: z.coerce.date().optional(),
  }),
});
