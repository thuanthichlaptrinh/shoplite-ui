import { formatPrice, readOneOf, readPositive, updateSearch, useLocale } from '@repo/shared';
import { CompCard, CompOverviewStrip, CompPageHeader } from '@repo/ui';
import { App, Empty, Input, Table, Tabs } from 'antd';
import { Wallet } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router';
import { CompLoadError } from '@/components/common/comp-load-error';
import { columnShops } from '@/components/tables/columns/column-shop';
import { ROWS_PER_PAGE } from '@/config/query-setting';
import { useCan } from '@/lib/auth/use-session';
import { getErrorMessage } from '@/lib/errors';
import { useSetShopStatus, useShopList, useShopSummary } from '@/lib/hooks/use-marketplace';
import { translate } from '@/locales/translate';
import { SHOP_STATUSES, type TypeShop } from '@/types/type-shop';

const KEYWORD_MAX_LENGTH = 100;
const ALL = 'all';

export default function ShopListPage() {
  useLocale();
  const { message, modal } = App.useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const params = {
    page: readPositive(search, 'page') ?? 1,
    per_page: ROWS_PER_PAGE,
    status: readOneOf(search, 'status', SHOP_STATUSES),
    keyword: search.get('keyword') ?? undefined,
  };
  const shops = useShopList(params);
  const summary = useShopSummary().data?.data;
  const setStatus = useSetShopStatus();

  const can = useCan();
  const change = (changes: Record<string, string | number | undefined>) => setSearch(updateSearch(search, changes));

  const saveStatus = async (shop: TypeShop) => {
    const isActive = shop.status === 'ACTIVE';
    try {
      await setStatus.mutateAsync({ id: shop.id, status: isActive ? 'SUSPENDED' : 'ACTIVE' });
      message.success(translate('shop', isActive ? 'suspended' : 'activated', { name: shop.name }));
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  // Suspending stops someone's sales, so it is confirmed. Undoing it harms nobody.
  const handleChangeStatus = (shop: TypeShop) => {
    if (shop.status === 'SUSPENDED') {
      void saveStatus(shop);
      return;
    }
    modal.confirm({
      title: translate('shop', 'suspend_confirm', { name: shop.name }),
      content: translate('shop', 'suspend_hint'),
      okText: translate('shop', 'suspend'),
      okButtonProps: { danger: true },
      cancelText: translate('common', 'cancel'),
      onOk: () => saveStatus(shop),
    });
  };

  return (
    <>
      <CompPageHeader title={translate('shop', 'title')} />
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
          <Table
            rowKey="id"
            loading={shops.isPending || shops.isPlaceholderData}
            columns={columnShops({
              canModerate: can('shop.moderate'),
              canViewProducts: can('product.view'),
              changingId: setStatus.isPending ? setStatus.variables.id : null,
              onViewProducts: (shop) => navigate(`/products?shop_id=${shop.id}`),
              onChangeStatus: handleChangeStatus,
            })}
            dataSource={shops.data?.data}
            locale={{ emptyText: <Empty className="py-10" description={translate('shop', 'empty')} /> }}
            scroll={{ x: 1000 }}
            pagination={{
              current: params.page,
              pageSize: params.per_page,
              total: shops.data?.meta.total,
              showSizeChanger: false,
              showTotal: (count) => translate('common', 'total', { count }),
              onChange: (page) => change({ page }),
            }}
          />
        )}
      </CompCard>
    </>
  );
}
