import { z } from 'zod';

const envSchema = z.object({
  // Empty means same origin.
  VITE_API_URL: z.string().default(''),
  // Sample data unless asked otherwise, so the page works without the backend.
  VITE_USE_API: z.stringbool().default(false),
});

export const env = envSchema.parse(import.meta.env);
