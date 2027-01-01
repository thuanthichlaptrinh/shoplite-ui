import { cn } from '@repo/shared';
import { Skeleton } from 'antd';
import { CompProductCard } from '@/components/product/comp-product-card';
import type { TypeProductSummary } from '@/types/type-product';

const SKELETON_KEYS = ['a', 'b', 'c', 'd', 'e', 'f'];

type CompProductGridProps = {
  /** undefined while loading. */
  products: TypeProductSummary[] | undefined;
  /** `narrow` leaves room for a sidebar. */
  size?: 'wide' | 'narrow';
};

export function CompProductGrid({ products, size = 'wide' }: CompProductGridProps) {
  const columns = size === 'wide' ? 'lg:grid-cols-6' : 'lg:grid-cols-4 xl:grid-cols-5';

  return (
    <div className={cn('grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4', columns)}>
      {products
        ? products.map((product) => <CompProductCard key={product.id} product={product} />)
        : SKELETON_KEYS.map((key) => (
            <div key={key} className="bg-(--app-bg-card) p-3">
              <Skeleton active paragraph={{ rows: 5 }} />
            </div>
          ))}
    </div>
  );
}
