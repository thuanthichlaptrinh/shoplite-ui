import { createHttpApi } from '@repo/api';
import { session } from '@/api/session';
import { env } from '@/schema/env';

export const httpApi = createHttpApi({ baseURL: env.VITE_API_URL, auth: session.http });
