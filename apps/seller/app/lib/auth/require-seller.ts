import { redirect } from 'react-router';
import { apiGetShop } from '@/api/api-shop';
import { useSessionStore } from '@/lib/store/session-store';

/** Every page behind the main layout needs a signed-in user who has opened a shop (SHOP-01). */
export async function requireSeller({ request }: { request: Request }): Promise<null> {
  if (!useSessionStore.getState().account) {
    throw redirect('/login');
  }
  const { data: shop } = await apiGetShop();
  if (!shop && new URL(request.url).pathname !== '/open-shop') {
    throw redirect('/open-shop');
  }
  return null;
}
