import {
  formatPrice,
  readOneOf,
  readPositive,
  updateSearch,
  useLocale,
  KEYWORD_MAX_LENGTH,
  readKeyword,
} from '@repo/shared';
import { CompCard, CompOverviewStrip, CompPageHeader, CompLoadError, CompTable, useConfirm } from '@repo/ui';
import { Input, Tabs } from 'antd';
import { Wallet } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router';
import { CompSampleNotice } from '@/components/common/comp-sample-notice';
import { columnShops } from '@/components/tables/columns/column-shop';
import { FEATURES } from '@/config/features';
import { ROWS_PER_PAGE } from '@/config/query-setting';
import { useCan } from '@/lib/auth/use-session';
import { useMutationShop } from '@/lib/hooks/shop/use-mutation-shop';
import { useShopList } from '@/lib/hooks/shop/use-shop-list';
import { useShopSummary } from '@/lib/hooks/shop/use-shop-summary';
import { translate } from '@/locales/translate';
import { SHOP_STATUSES, type TypeShop } from '@/types/type-shop';

const ALL = 'all';

export default function ShopListPage() {
  useLocale();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const params = {
    page: readPositive(search, 'page') ?? 1,
    per_page: ROWS_PER_PAGE,
    status: readOneOf(search, 'status', SHOP_STATUSES),
    keyword: readKeyword(search),
  };
  const shops = useShopList(params);
  const summary = useShopSummary().data?.data;
  const { mutationSetStatus } = useMutationShop();
  const can = useCan();

  const change = (changes: Record<string, string | number | undefined>, options?: { replace: boolean }) =>
    setSearch(updateSearch(search, changes), options);

  // Suspending stops someone's sales, so it is confirmed. Undoing it harms nobody.
  const handleChangeStatus = (shop: TypeShop) => {
    if (shop.status === 'SUSPENDED') {
      mutationSetStatus.mutate({ shop, status: 'ACTIVE' });
      return;
    }
    confirm({
      title: translate('shop', 'suspend_confirm', { name: shop.name }),
      content: translate('shop', 'suspend_hint'),
      okText: translate('shop', 'suspend'),
      danger: true,
      onOk: () => mutationSetStatus.mutateAsync({ shop, status: 'SUSPENDED' }),
    });
  };

  return (
    <>
      <CompPageHeader title={translate('shop', 'title')} />
      <CompSampleNotice />
      <CompOverviewStrip
        icon={Wallet}
        label={translate('shop', 'revenue_30')}
        value={summary ? formatPrice(summary.revenue) : '–'}
        totalLabel={translate('shop', 'total')}
        parts={[
          { label: translate('shop', 'status_ACTIVE'), count: summary?.ACTIVE ?? 0, color: 'success' },
          { label: translate('shop', 'status_SUSPENDED'), count: summary?.SUSPENDED ?? 0, color: 'danger' },
        ]}
      />
      <CompCard>
        <Tabs
          activeKey={params.status ?? ALL}
          items={[
            { key: ALL, label: `${translate('shop', 'tab_all')}${summary ? ` (${summary.total})` : ''}` },
            ...SHOP_STATUSES.map((status) => ({
              key: status,
              label: `${translate('shop', `status_${status}`)}${summary ? ` (${summary[status]})` : ''}`,
            })),
          ]}
          onChange={(status) => change({ status: status === ALL ? undefined : status })}
        />
        <Input.Search
          // Follows the address when the user goes back.
          key={params.keyword}
          allowClear
          className="max-w-80 pb-4"
          defaultValue={params.keyword}
          maxLength={KEYWORD_MAX_LENGTH}
          placeholder={translate('shop', 'search')}
          onSearch={(keyword) => change({ keyword: keyword.trim() })}
        />
        {shops.isError ? (
          <CompLoadError onRetry={shops.refetch} />
        ) : (
          <CompTable
            loading={shops.isPending || shops.isPlaceholderData}
            columns={columnShops({
              canModerate: can('shop.moderate'),
              canViewProducts: FEATURES.marketplace && can('product.view'),
              changingId: mutationSetStatus.isPending ? mutationSetStatus.variables.shop.id : null,
              onViewProducts: (shop) => navigate(`/products?shop_id=${shop.id}`),
              onChangeStatus: handleChangeStatus,
            })}
            dataSource={shops.data?.data}
            emptyText={translate('shop', 'empty')}
            minWidth={1000}
            paging={{
              ...params,
              total: shops.data?.meta.total,
              onChange: (page, options) => change({ page }, options),
            }}
          />
        )}
      </CompCard>
    </>
  );
}
