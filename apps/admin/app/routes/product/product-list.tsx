import { formatNumber, readOneOf, readPositive, updateSearch, useLocale } from '@repo/shared';
import { CompCard, CompOverviewStrip, CompPageHeader } from '@repo/ui';
import { App, Empty, Input, Select, Table, Tabs } from 'antd';
import { Eye } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { CompLoadError } from '@/components/common/comp-load-error';
import { columnProducts } from '@/components/tables/columns/column-product';
import { ROWS_PER_PAGE } from '@/config/query-setting';
import { useCan } from '@/lib/auth/use-session';
import { getErrorMessage } from '@/lib/errors';
import { useProductFilters, useProductList, useProductSummary, useSetProductHidden } from '@/lib/hooks/use-marketplace';
import { translate } from '@/locales/translate';
import { PRODUCT_TABS, type TypeProduct } from '@/types/type-product';

const KEYWORD_MAX_LENGTH = 100;

const toOptions = (items: { id: number; name: string }[] | undefined) =>
  items?.map(({ id, name }) => ({ value: id, label: name }));

export default function ProductListPage() {
  useLocale();
  const { message, modal } = App.useApp();
  const [search, setSearch] = useSearchParams();
  const params = {
    page: readPositive(search, 'page') ?? 1,
    per_page: ROWS_PER_PAGE,
    tab: readOneOf(search, 'tab', PRODUCT_TABS) ?? 'all',
    keyword: search.get('keyword') ?? undefined,
    category_id: readPositive(search, 'category_id'),
    shop_id: readPositive(search, 'shop_id'),
  } as const;
  const products = useProductList(params);
  const summary = useProductSummary().data?.data;
  const filters = useProductFilters().data?.data;
  const setHidden = useSetProductHidden();

  const can = useCan();
  const change = (changes: Record<string, string | number | undefined>) => setSearch(updateSearch(search, changes));

  const saveHidden = async (product: TypeProduct) => {
    const isHidden = !product.is_hidden;
    try {
      await setHidden.mutateAsync({ id: product.id, isHidden });
      message.success(translate('product', isHidden ? 'hidden' : 'unhidden'));
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  // Hiding stops someone's sales, so it is confirmed. Undoing it harms nobody.
  const handleToggleHidden = (product: TypeProduct) => {
    if (product.is_hidden) {
      void saveHidden(product);
      return;
    }
    modal.confirm({
      title: translate('product', 'hide_confirm', { name: product.name }),
      content: translate('product', 'hide_hint'),
      okText: translate('product', 'hide'),
      okButtonProps: { danger: true },
      cancelText: translate('common', 'cancel'),
      onOk: () => saveHidden(product),
    });
  };

  return (
    <>
      <CompPageHeader title={translate('product', 'title')} />
      <CompOverviewStrip
        icon={Eye}
        label={translate('product', 'visible_count')}
        value={summary ? formatNumber(summary.visible) : '–'}
        totalLabel={translate('product', 'total')}
        parts={[
          {
            label: translate('product', 'in_stock'),
            count: summary ? summary.visible - summary.sold_out : 0,
            color: 'success',
          },
          { label: translate('product', 'sold_out'), count: summary?.sold_out ?? 0, color: 'warning' },
          { label: translate('product', 'hidden_label'), count: summary?.hidden ?? 0, color: 'danger' },
        ]}
      />
      <CompCard>
        <Tabs
          activeKey={params.tab}
          items={PRODUCT_TABS.map((tab) => ({
            key: tab,
            label: `${translate('product', `tab_${tab}`)}${summary ? ` (${summary[tab]})` : ''}`,
          }))}
          onChange={(tab) => change({ tab: tab === 'all' ? undefined : tab })}
        />
        <div className="flex flex-wrap gap-3 pb-4">
          <Input.Search
            // Follows the address when the user goes back.
            key={params.keyword}
            allowClear
            className="max-w-80"
            defaultValue={params.keyword}
            maxLength={KEYWORD_MAX_LENGTH}
            placeholder={translate('product', 'search')}
            onSearch={(keyword) => change({ keyword: keyword.trim() })}
          />
          <Select
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            className="w-52"
            aria-label={translate('product', 'filter_category')}
            placeholder={translate('product', 'filter_category')}
            value={params.category_id}
            options={toOptions(filters?.categories)}
            onChange={(categoryId: number | undefined) => change({ category_id: categoryId })}
          />
          <Select
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            className="w-52"
            aria-label={translate('product', 'filter_shop')}
            placeholder={translate('product', 'filter_shop')}
            value={params.shop_id}
            options={toOptions(filters?.shops)}
            onChange={(shopId: number | undefined) => change({ shop_id: shopId })}
          />
        </div>
        {products.isError ? (
          <CompLoadError onRetry={products.refetch} />
        ) : (
          <Table
            rowKey="id"
            loading={products.isPending || products.isPlaceholderData}
            columns={columnProducts({
              canModerate: can('product.moderate'),
              changingId: setHidden.isPending ? setHidden.variables.id : null,
              onToggleHidden: handleToggleHidden,
            })}
            dataSource={products.data?.data}
            locale={{ emptyText: <Empty className="py-10" description={translate('product', 'empty')} /> }}
            scroll={{ x: 1000 }}
            pagination={{
              current: params.page,
              pageSize: params.per_page,
              total: products.data?.meta.total,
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
