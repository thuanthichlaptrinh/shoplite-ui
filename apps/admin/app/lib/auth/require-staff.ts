import { loginPath } from '@repo/shared';
import { redirect } from 'react-router';
import { session } from '@/api/session';

/** Every page behind the main layout needs a signed-in person with at least one permission. */
export async function requireStaff({ request }: { request: Request }): Promise<null> {
  const { user } = await session.restore();
  if (!user || user.must_change_password || user.permissions.length === 0) {
    const { pathname, search } = new URL(request.url);
    throw redirect(loginPath(pathname + search));
  }
  return null;
}
