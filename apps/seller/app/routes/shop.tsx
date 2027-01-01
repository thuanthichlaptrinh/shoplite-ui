import { formatDate, useLocale } from '@repo/shared';
import { CompCard, CompPageHeader, CompStatus } from '@repo/ui';
import { Avatar, Spin } from 'antd';
import { MapPin, Store } from 'lucide-react';
import { useState } from 'react';
import { CompLoadError } from '@/components/common/comp-load-error';
import { CompShopForm } from '@/components/shop/comp-shop-form';
import { useProductSummary } from '@/lib/hooks/use-product';
import { useShop } from '@/lib/hooks/use-shop';
import { translate } from '@/locales/translate';
import type { TypeShop, TypeShopPayload } from '@/types/type-shop';

export default function ShopPage() {
  useLocale();
  const query = useShop();

  if (query.isError) {
    return <CompLoadError onRetry={query.refetch} />;
  }
  const shop = query.data?.data;
  // The key gives the form a fresh start, and the new lock_version, after every save.
  return shop ? <ShopProfile key={shop.lock_version} shop={shop} /> : <Spin className="py-40" />;
}

function ShopProfile({ shop }: { shop: TypeShop }) {
  const [values, setValues] = useState<TypeShopPayload>(shop);
  const selling = useProductSummary().data?.data.selling;
  const isActive = shop.status === 'ACTIVE';

  return (
    <>
      <CompPageHeader title={translate('shop', 'title')} />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_22rem]">
        <CompCard>
          <CompShopForm shop={shop} onValuesChange={setValues} />
        </CompCard>
        <CompCard title={translate('shop', 'preview')}>
          <div className="flex items-center gap-4">
            <Avatar size={64} className="shrink-0 bg-(--app-primary)!" icon={<Store className="size-8" />} />
            <div className="min-w-0">
              <p className="truncate text-base font-medium">{values.name}</p>
              <p className="flex items-center gap-1 text-sm text-(--app-text-muted)">
                <MapPin className="size-3.5" />
                {values.location}
              </p>
            </div>
          </div>
          <p className="py-4 text-sm break-words whitespace-pre-line">{values.description}</p>
          <dl className="grid grid-cols-[1fr_auto] gap-y-3 border-t border-(--app-border) pt-4 text-sm">
            <dt className="text-(--app-text-muted)">{translate('shop', 'products')}</dt>
            <dd>{selling}</dd>
            <dt className="text-(--app-text-muted)">{translate('shop', 'status')}</dt>
            <dd>
              <CompStatus
                tone={isActive ? 'success' : 'danger'}
                label={translate('shop', isActive ? 'active' : 'suspended')}
              />
            </dd>
          </dl>
          <p className="pt-3 text-sm text-(--app-text-muted)">
            {translate('shop', 'joined', { date: formatDate(shop.created_at) })}
          </p>
        </CompCard>
      </div>
    </>
  );
}
