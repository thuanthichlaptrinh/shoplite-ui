import { createHttpApi } from '@repo/api';
import { env } from '@/schema/env';

export const httpApi = createHttpApi({ baseURL: env.VITE_API_URL });
