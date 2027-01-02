import { readOneOf, readPositive, updateSearch, useLocale, KEYWORD_MAX_LENGTH, readKeyword } from '@repo/shared';
import { CompCard, CompPageHeader, CompLoadError, CompButton, CompTable } from '@repo/ui';
import { DatePicker, Input, Tabs } from 'antd';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router';
import { columnOrders } from '@/components/tables/columns/column-order';
import { orderStatusLabel } from '@/config/order-status';
import { ORDERS_PER_PAGE } from '@/config/query-setting';
import { useOrderList } from '@/lib/hooks/order/use-order-list';
import { useOrderSummary } from '@/lib/hooks/order/use-order-summary';
import { translate } from '@/locales/translate';
import { ORDER_STATUSES } from '@/types/type-order';

const ALL = 'all';
const API_DATE = 'YYYY-MM-DD';

function readDate(search: URLSearchParams, key: string): string | undefined {
  const value = search.get(key);
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && dayjs(value).isValid() ? value : undefined;
}

export default function OrderListPage() {
  useLocale();
  const [search, setSearch] = useSearchParams();
  const params = {
    page: readPositive(search, 'page') ?? 1,
    per_page: ORDERS_PER_PAGE,
    status: readOneOf(search, 'status', ORDER_STATUSES),
    keyword: readKeyword(search),
    from: readDate(search, 'from'),
    to: readDate(search, 'to'),
  };
  const orders = useOrderList(params);
  const counts = useOrderSummary().data?.data;
  const hasFilter = Boolean(params.keyword || params.from || params.to);

  const change = (changes: Record<string, string | number | undefined>, options?: { replace: boolean }) =>
    setSearch(updateSearch(search, changes), options);

  return (
    <>
      <CompPageHeader title={translate('order', 'title')} />
      <CompCard>
        <Tabs
          activeKey={params.status ?? ALL}
          items={[
            { key: ALL, label: translate('common', 'all') },
            ...ORDER_STATUSES.map((status) => ({
              key: status,
              label: `${orderStatusLabel(status)}${counts ? ` (${counts[status]})` : ''}`,
            })),
          ]}
          onChange={(status) => change({ status: status === ALL ? undefined : status })}
        />
        <div className="flex flex-wrap gap-3 pb-4">
          <Input.Search
            // Follows the address when the user goes back.
            key={params.keyword}
            allowClear
            className="max-w-80"
            defaultValue={params.keyword}
            maxLength={KEYWORD_MAX_LENGTH}
            placeholder={translate('order', 'search_placeholder')}
            onSearch={(keyword) => change({ keyword: keyword.trim() })}
          />
          <DatePicker.RangePicker
            allowEmpty={[true, true]}
            value={[params.from ? dayjs(params.from) : null, params.to ? dayjs(params.to) : null]}
            placeholder={[translate('order', 'from'), translate('order', 'to')]}
            disabledDate={(date) => date.isAfter(dayjs(), 'day')}
            onChange={(range) => change({ from: range?.[0]?.format(API_DATE), to: range?.[1]?.format(API_DATE) })}
          />
          {hasFilter ? (
            <CompButton onClick={() => change({ keyword: undefined, from: undefined, to: undefined })}>
              {translate('common', 'reset')}
            </CompButton>
          ) : null}
        </div>
        {orders.isError ? (
          <CompLoadError onRetry={orders.refetch} />
        ) : (
          <CompTable
            // While another tab loads its predecessor stays visible, covered so it cannot be clicked by mistake.
            loading={orders.isPending || orders.isPlaceholderData}
            columns={columnOrders()}
            dataSource={orders.data?.data}
            emptyText={translate('order', 'empty')}
            minWidth={960}
            paging={{
              ...params,
              total: orders.data?.meta.total,
              onChange: (page, options) => change({ page }, options),
            }}
          />
        )}
      </CompCard>
    </>
  );
}
