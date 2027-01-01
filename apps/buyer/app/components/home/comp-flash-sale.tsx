import { ChevronRight, Zap } from 'lucide-react';
import { formatPrice } from '@repo/shared';
import { CompImage } from '@repo/ui';
import { Link } from 'react-router';
import { FLASH_SALE_PRODUCTS } from '@/config/query-setting';
import { getDiscount } from '@/lib/get-discount';
import { useProductList } from '@/lib/hooks/product/use-product-list';
import { useCountdown } from '@/lib/hooks/ui/use-countdown';
import { translate } from '@/locales/translate';

export function CompFlashSale() {
  const products = useProductList({ page: 1, per_page: FLASH_SALE_PRODUCTS, sort: 'best_selling' });

  return (
    <section className="bg-(--app-bg-card)">
      <div className="flex items-center gap-4 px-5 py-4">
        <h2 className="flex items-center gap-1 text-xl font-bold text-(--app-primary) uppercase italic">
          <Zap className="size-5 fill-current" />
          {translate('home', 'flash_sale')}
        </h2>
        <CompCountdown />
        <Link
          to="/search?sort=best_selling"
          className="ml-auto flex items-center text-sm text-(--app-primary) hover:text-(--app-primary-dark)"
        >
          {translate('common', 'see_all')} <ChevronRight className="size-4" />
        </Link>
      </div>
      <ul className="flex min-h-56 gap-2 overflow-x-auto px-3 pb-4">
        {products.data?.data.map((product) => (
          <li key={product.id} className="w-36 shrink-0 lg:w-auto lg:flex-1">
            <Link to={`/products/${product.id}`} className="relative block text-center">
              <CompImage src={product.image_url} alt={product.name} className="aspect-square w-full" />
              <span className="absolute top-0 right-0 bg-(--app-accent) px-1 py-0.5 text-xs font-medium text-(--app-text-strong)">
                -{getDiscount(product)}%
              </span>
              <span className="block py-2 text-lg text-(--app-primary)">{formatPrice(product.price)}</span>
              <span className="mx-2 block rounded-full bg-(--app-primary) py-0.5 text-xs text-(--app-on-primary)">
                {translate('home', 'selling_fast')}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Its own component, so the tick every second does not render the product row again. */
function CompCountdown() {
  const parts = useCountdown();
  const text = parts.join(':');

  return (
    <div role="timer" aria-label={`${translate('home', 'ends_in')} ${text}`} className="flex gap-1">
      {(['hours', 'minutes', 'seconds'] as const).map((unit, index) => (
        <span
          key={unit}
          className="w-7 rounded-xs bg-(--app-text-strong) py-0.5 text-center text-sm font-bold text-(--app-on-primary) tabular-nums"
        >
          {parts[index]}
        </span>
      ))}
    </div>
  );
}
