import { CompButton } from '@repo/ui';
import { Store } from 'lucide-react';
import { formatCount } from '@repo/shared';
import { Avatar } from 'antd';
import { useComingSoon } from '@/lib/hooks/ui/use-coming-soon';
import { translate } from '@/locales/translate';
import type { TypeShop } from '@/types/type-product';

export function CompShopCard({ shop }: { shop: TypeShop }) {
  const showComingSoon = useComingSoon();
  const stats = [
    { label: translate('product', 'reviews'), value: shop.rating.toFixed(1) },
    { label: translate('product', 'shop_products'), value: formatCount(shop.product_count) },
    { label: translate('product', 'shop_followers'), value: formatCount(shop.follower_count) },
  ];

  return (
    <section className="flex flex-wrap items-center gap-x-10 gap-y-5 bg-(--app-bg-card) p-6">
      <div className="flex items-center gap-4">
        <Avatar size={72} className="bg-(--app-primary)!" icon={<Store className="size-9" />} />
        <div>
          <h2 className="text-base font-medium">{shop.name}</h2>
          <p className="pb-2 text-sm text-(--app-text-muted)">{shop.location}</p>
          <CompButton size="small" icon={<Store className="size-4" />} onClick={showComingSoon}>
            {translate('product', 'view_shop')}
          </CompButton>
        </div>
      </div>
      <dl className="flex flex-wrap gap-x-12 gap-y-2 text-sm">
        {stats.map((stat) => (
          <div key={stat.label} className="flex gap-3">
            <dt className="text-(--app-text-muted)">{stat.label}</dt>
            <dd className="text-(--app-primary)">{stat.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
