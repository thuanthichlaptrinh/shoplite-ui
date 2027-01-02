import {
  formatNumber,
  readOneOf,
  readPositive,
  updateSearch,
  useLocale,
  KEYWORD_MAX_LENGTH,
  readKeyword,
} from '@repo/shared';
import {
  CompCard,
  CompOverviewStrip,
  CompPageHeader,
  CompLoadError,
  CompButton,
  CompTable,
  useConfirm,
} from '@repo/ui';
import { Input, Select, Tabs } from 'antd';
import { Eye, Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CompCategorySelect } from '@/components/form/product/comp-category-select';
import { CompProductFormModal } from '@/components/form/product/comp-product-form-modal';
import { columnProducts } from '@/components/tables/columns/column-product';
import { FEATURES } from '@/config/features';
import { ROWS_PER_PAGE } from '@/config/query-setting';
import { useCan } from '@/lib/auth/use-session';
import { useMutationProduct } from '@/lib/hooks/product/use-mutation-product';
import { useProductList } from '@/lib/hooks/product/use-product-list';
import { useProductSummary } from '@/lib/hooks/product/use-product-summary';
import { useShopNames } from '@/lib/hooks/shop/use-shop-names';
import { translate } from '@/locales/translate';
import { PRODUCT_TABS, type TypeProduct, type TypeProductDetail } from '@/types/type-product';

const MARKETPLACE = { enabled: FEATURES.marketplace };

export default function ProductListPage() {
  useLocale();
  const confirm = useConfirm();
  const can = useCan();
  const [search, setSearch] = useSearchParams();
  const [formTarget, setFormTarget] = useState<TypeProductDetail | 'new' | null>(null);
  const params = {
    page: readPositive(search, 'page') ?? 1,
    per_page: ROWS_PER_PAGE,
    keyword: readKeyword(search),
    category_id: readPositive(search, 'category_id'),
    ...(FEATURES.marketplace
      ? { tab: readOneOf(search, 'tab', PRODUCT_TABS) ?? 'all', shop_id: readPositive(search, 'shop_id') }
      : {}),
  };
  const products = useProductList(params);
  const summary = useProductSummary(MARKETPLACE).data?.data;
  const shops = useShopNames(MARKETPLACE).data?.data;
  const { mutationDelete, mutationLoad, mutationSetHidden } = useMutationProduct();

  const change = (changes: Record<string, string | number | undefined>, options?: { replace: boolean }) =>
    setSearch(updateSearch(search, changes), options);

  const handleEdit = (product: TypeProduct) =>
    mutationLoad.mutate(product, { onSuccess: ({ data }) => setFormTarget(data) });

  const handleDelete = (product: TypeProduct) => {
    confirm({
      title: translate('product', 'delete_confirm', { name: product.name }),
      okText: translate('common', 'delete'),
      danger: true,
      onOk: () => mutationDelete.mutateAsync(product),
    });
  };

  // Hiding stops someone's sales, so it is confirmed. Undoing it harms nobody.
  const handleToggleHidden = (product: TypeProduct) => {
    if (product.is_hidden) {
      mutationSetHidden.mutate({ id: product.id, isHidden: false });
      return;
    }
    confirm({
      title: translate('product', 'hide_confirm', { name: product.name }),
      content: translate('product', 'hide_hint'),
      okText: translate('product', 'hide'),
      danger: true,
      onOk: () => mutationSetHidden.mutateAsync({ id: product.id, isHidden: true }),
    });
  };

  const busy = [mutationLoad, mutationSetHidden].find((mutation) => mutation.isPending)?.variables;

  return (
    <>
      <CompPageHeader
        title={translate('product', 'title')}
        actions={
          can('product.manage') ? (
            <CompButton type="primary" icon={<Plus className="size-4" />} onClick={() => setFormTarget('new')}>
              {translate('product', 'create')}
            </CompButton>
          ) : null
        }
      />
      {FEATURES.marketplace ? (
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
      ) : null}
      <CompCard>
        {FEATURES.marketplace ? (
          <Tabs
            activeKey={params.tab}
            items={PRODUCT_TABS.map((tab) => ({
              key: tab,
              label: `${translate('product', `tab_${tab}`)}${summary ? ` (${summary[tab]})` : ''}`,
            }))}
            onChange={(tab) => change({ tab: tab === 'all' ? undefined : tab })}
          />
        ) : null}
        <div className="flex flex-wrap gap-3 pb-4">
          <Input.Search
            // Follows the address when the user goes back.
            key={params.keyword}
            allowClear
            className="max-w-80"
            defaultValue={params.keyword}
            maxLength={KEYWORD_MAX_LENGTH}
            placeholder={translate('product', FEATURES.marketplace ? 'search' : 'search_name')}
            onSearch={(keyword) => change({ keyword: keyword.trim() })}
          />
          <CompCategorySelect
            allowClear
            className="w-52"
            aria-label={translate('product', 'filter_category')}
            value={params.category_id}
            onChange={(categoryId) => change({ category_id: categoryId })}
          />
          {FEATURES.marketplace ? (
            <Select
              allowClear
              showSearch={{ optionFilterProp: 'label' }}
              className="w-52"
              aria-label={translate('product', 'filter_shop')}
              placeholder={translate('product', 'filter_shop')}
              value={shops ? params.shop_id : undefined}
              options={shops?.map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(shopId: number | undefined) => change({ shop_id: shopId })}
            />
          ) : null}
        </div>
        {products.isError ? (
          <CompLoadError onRetry={products.refetch} />
        ) : (
          <CompTable
            loading={products.isPending || products.isPlaceholderData}
            columns={columnProducts({
              hasMarketplace: FEATURES.marketplace,
              canManage: can('product.manage'),
              canModerate: FEATURES.marketplace && can('product.moderate'),
              busyId: busy?.id ?? null,
              onEdit: handleEdit,
              onDelete: handleDelete,
              onToggleHidden: handleToggleHidden,
            })}
            dataSource={products.data?.data}
            emptyText={translate('product', 'empty')}
            minWidth={1000}
            paging={{
              ...params,
              total: products.data?.meta.total,
              onChange: (page, options) => change({ page }, options),
            }}
          />
        )}
      </CompCard>
      {formTarget ? (
        <CompProductFormModal editing={formTarget === 'new' ? null : formTarget} onClose={() => setFormTarget(null)} />
      ) : null}
    </>
  );
}
