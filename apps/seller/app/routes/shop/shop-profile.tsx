import { formatDate, useLocale } from '@repo/shared';
import { CompCard, CompPageHeader, CompStatus, CompLoadError } from '@repo/ui';
import { Avatar, Spin } from 'antd';
import { MapPin, Store } from 'lucide-react';
import { useState } from 'react';
import { CompShopForm } from '@/components/shop/comp-shop-form';
import { useShop } from '@/lib/hooks/shop/use-shop';
import { translate } from '@/locales/translate';
import type { TypeShop, TypeShopSaveRequest } from '@/types/type-shop';

export default function ShopPage() {
  useLocale();
  const query = useShop();
  const [formKey, setFormKey] = useState(0);

  // Not isError: that is also true when reloading fails later, and would take away what is being typed.
  if (query.isLoadingError) {
    return <CompLoadError onRetry={query.refetch} />;
  }
  const shop = query.data?.data;
  // The key gives the form a fresh start, and the new lock_version, after a save. Not after every reload of the data.
  return shop ? (
    <ShopProfile key={formKey} shop={shop} onDone={() => setFormKey((key) => key + 1)} />
  ) : (
    <Spin className="py-40" />
  );
}

function ShopProfile({ shop, onDone }: { shop: TypeShop; onDone: () => void }) {
  const [opened] = useState(shop);
  const [values, setValues] = useState<TypeShopSaveRequest>(shop);
  const isActive = shop.status === 'ACTIVE';

  return (
    <>
      <CompPageHeader title={translate('shop', 'title')} />
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_22rem]">
        <CompCard>
          <CompShopForm shop={opened} onDone={onDone} onValuesChange={setValues} />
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
