import { readReturnPath } from '@repo/shared';
import { redirect } from 'react-router';
import { session } from '@/api/session';

/** The sign-in pages are of no use to somebody who is signed in. */
export async function redirectSignedIn({ request }: { request: Request }) {
  const { user } = await session.restore();
  return user ? redirect(readReturnPath(new URL(request.url).searchParams)) : null;
}
