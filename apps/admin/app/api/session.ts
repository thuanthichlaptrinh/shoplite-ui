import { createAuthApi, createAuthSession } from '@repo/api';
import { clearQueries } from '@repo/ui';
import { env } from '@/schema/env';

/** Who is signed in. Components read it with `useSession` and `useCan`. */
export const session = createAuthSession({
  api: createAuthApi(env.VITE_API_URL, 'admin'),
  withPermissions: true,
  onSignedOut: clearQueries,
});
