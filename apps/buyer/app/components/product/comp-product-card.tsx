import { MapPin, Star } from 'lucide-react';
import { formatCount, formatPrice } from '@repo/shared';
import { CompImage } from '@repo/ui';
import { Link } from 'react-router';
import { getDiscount } from '@/lib/get-discount';
import { translate } from '@/locales/translate';
import type { TypeProductSummary } from '@/types/type-product';

export function CompProductCard({ product }: { product: TypeProductSummary }) {
  const discount = getDiscount(product);

  return (
    <Link
      to={`/products/${product.id}`}
      prefetch="intent"
      className="relative flex h-full flex-col border border-transparent bg-(--app-bg-card) text-(--app-text-strong) shadow-sm transition hover:-translate-y-px hover:border-(--app-primary) hover:text-(--app-text-strong) hover:shadow-md"
    >
      <CompImage src={product.image_url} alt="" className="aspect-square w-full object-cover" loading="lazy" />
      {discount > 0 ? (
        <span className="absolute top-0 right-0 bg-(--app-primary-soft) px-1 py-0.5 text-xs text-(--app-primary)">
          -{discount}%
        </span>
      ) : null}
      <div className="flex flex-1 flex-col gap-2 p-2">
        <h3 className="line-clamp-2 min-h-10 text-sm leading-5">{product.name}</h3>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-2">
          <span className="text-base font-medium text-(--app-primary)">{formatPrice(product.price)}</span>
          {product.sold_count === undefined ? null : (
            <span className="text-xs text-(--app-text-muted)">
              {translate('common', 'sold', { count: formatCount(product.sold_count) })}
            </span>
          )}
        </div>
        {product.rating || product.shop_location ? (
          <div className="flex items-center justify-between gap-2 text-xs text-(--app-text-muted)">
            {product.rating ? (
              <span className="flex items-center gap-1">
                <Star className="size-4 fill-current text-(--app-accent)" />
                {product.rating.toFixed(1)}
              </span>
            ) : null}
            {product.shop_location ? (
              <span className="flex min-w-0 items-center gap-1">
                <MapPin className="size-4" />
                <span className="truncate">{product.shop_location}</span>
              </span>
            ) : null}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
