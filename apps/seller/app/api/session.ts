import { createAuthApi, createAuthSession } from '@repo/api';
import { clearQueries } from '@repo/ui';
import { API_URL } from '@/config/env';

/** Who is signed in. Components read it with `useSession`. */
export const session = createAuthSession({
  api: createAuthApi(API_URL, 'seller'),
  onSignedOut: clearQueries,
});
