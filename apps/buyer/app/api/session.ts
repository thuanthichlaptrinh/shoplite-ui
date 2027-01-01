import { createAuthApi, createAuthSession } from '@repo/api';
import { API_URL, USE_API } from '@/config/env';
import { mockAuthApi } from '@/mocks/auth';

/** Who is signed in. Components read it with `useSession`. */
export const session = createAuthSession({ api: USE_API ? createAuthApi(API_URL) : mockAuthApi });
