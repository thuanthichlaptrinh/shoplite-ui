import { createAuthApi, createAuthSession } from '@repo/api';
import { mockAuthApi } from '@/mocks/identity';
import { env } from '@/schema/env';

/** Who is signed in. Components read it with `useSession` and `useCan`. */
export const session = createAuthSession({
  api: env.VITE_USE_API ? createAuthApi(env.VITE_API_URL) : mockAuthApi,
  withPermissions: true,
});
