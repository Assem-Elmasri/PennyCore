import { z } from 'zod';

const passwordSchema = z.string().min(8).max(72); 

export const registerSchema = z.object({
    body: z.object({
        email: z.string().email().toLowerCase().trim(),
        name: z.string().min(2).max(50).trim(),
        password: passwordSchema,
    })
});

export const loginSchema = z.object({
    body: z.object({
        email: z.string().email().toLowerCase().trim(),
        password: passwordSchema,
    })
});