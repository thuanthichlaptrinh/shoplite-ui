import { z } from 'zod';

const envSchema = z.object({
  // Empty means same origin.
  VITE_API_URL: z.string().default(''),
});

export const env = envSchema.parse(import.meta.env);
