import { loginPath } from '@repo/shared';
import { queryClient } from '@repo/ui';
import { redirect } from 'react-router';
import { session } from '@/api/session';
import { OPEN_SHOP_PATH, SELLER_ROLE } from '@/lib/auth/constants';
import { shopQuery } from '@/lib/hooks/shop/use-shop';

/** Every page needs a signed-in person. Without a shop there is only one page for them: opening it (SHOP-01). */
export async function requireSeller({ request }: { request: Request }): Promise<null> {
  const { pathname, search } = new URL(request.url);
  const { user } = await session.restore();
  if (!user || user.must_change_password) {
    throw redirect(loginPath(pathname + search));
  }

  // Read once and kept, until a mutation says it has changed.
  const { data: shop } = await queryClient.fetchQuery({ ...shopQuery, staleTime: Infinity });
  const isOpening = pathname === OPEN_SHOP_PATH;
  if (!shop) {
    if (!isOpening) {
      throw redirect(OPEN_SHOP_PATH);
    }
    return null;
  }

  // The shop was opened a moment ago, and the access token is older than that.
  if (!user.roles.includes(SELLER_ROLE)) {
    await session.http.refresh();
  }
  if (isOpening) {
    throw redirect('/');
  }
  return null;
}
