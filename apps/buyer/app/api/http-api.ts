import { createHttpApi } from '@repo/api';
import { session } from '@/api/session';
import { API_URL } from '@/config/env';

export const httpApi = createHttpApi({ baseURL: API_URL, auth: session.http });
