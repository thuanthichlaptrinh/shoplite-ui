import { readOneOf, readPositive, updateSearch, useLocale, KEYWORD_MAX_LENGTH, readKeyword } from '@repo/shared';
import { CompCard, CompPageHeader, CompLoadError, CompButton, CompTable } from '@repo/ui';
import { Input, Select, Tabs } from 'antd';
import { Plus } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { CompStockOverview } from '@/components/product/comp-stock-overview';
import { useProductActions } from '@/components/product/use-product-actions';
import { columnProducts, columnVariants } from '@/components/tables/columns/column-product';
import { PRODUCTS_PER_PAGE } from '@/config/query-setting';
import { useCategories } from '@/lib/hooks/product/use-categories';
import { useProductList } from '@/lib/hooks/product/use-product-list';
import { useProductSummary } from '@/lib/hooks/product/use-product-summary';
import { translate } from '@/locales/translate';
import { PRODUCT_SORTS, PRODUCT_TABS, type TypeProduct, type TypeProductSort } from '@/types/type-product';

const getSortOptions = (): { value: TypeProductSort; label: string }[] => [
  { value: '-updated_at', label: translate('product', 'sort_updated') },
  { value: 'name', label: translate('product', 'sort_name') },
  { value: '-sold_count', label: translate('product', 'sort_sold') },
  { value: 'stock', label: translate('product', 'sort_stock') },
];

const renderVariants = (product: TypeProduct) => (
  <CompTable size="small" columns={columnVariants()} dataSource={product.variants} />
);

export default function ProductListPage() {
  useLocale();
  const navigate = useNavigate();
  const [search, setSearch] = useSearchParams();
  const params = {
    page: readPositive(search, 'page') ?? 1,
    per_page: PRODUCTS_PER_PAGE,
    tab: readOneOf(search, 'tab', PRODUCT_TABS) ?? 'all',
    sort: readOneOf(search, 'sort', PRODUCT_SORTS) ?? '-updated_at',
    keyword: readKeyword(search),
    category_id: readPositive(search, 'category_id'),
  } as const;
  const products = useProductList(params);
  const counts = useProductSummary().data?.data;
  const categories = useCategories().data?.data;
  const { togglePublished, confirmRemove, publishingId } = useProductActions();

  const change = (changes: Record<string, string | number | undefined>, options?: { replace: boolean }) =>
    setSearch(updateSearch(search, changes), options);
  const categoryNames = useMemo(() => new Map(categories?.map(({ id, name }) => [id, name])), [categories]);

  return (
    <>
      <CompPageHeader
        title={translate('product', 'title')}
        actions={
          <Link to="/products/new">
            <CompButton type="primary" tabIndex={-1} icon={<Plus className="size-4" />}>
              {translate('product', 'create')}
            </CompButton>
          </Link>
        }
      />
      <CompStockOverview />
      <CompCard>
        <Tabs
          activeKey={params.tab}
          items={PRODUCT_TABS.map((tab) => ({
            key: tab,
            label: `${translate('product', `tab_${tab}`)}${counts ? ` (${counts[tab]})` : ''}`,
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
            placeholder={translate('product', 'search_placeholder')}
            onSearch={(keyword) => change({ keyword: keyword.trim() })}
          />
          <Select
            allowClear
            showSearch={{ optionFilterProp: 'label' }}
            className="w-52"
            aria-label={translate('product', 'category')}
            placeholder={translate('product', 'category')}
            value={params.category_id}
            options={categories?.map(({ id, name }) => ({ value: id, label: name }))}
            onChange={(categoryId: number | undefined) => change({ category_id: categoryId })}
          />
          <Select<TypeProductSort>
            className="w-44 sm:ml-auto"
            aria-label={translate('product', 'sort')}
            value={params.sort}
            options={getSortOptions()}
            onChange={(sort) => change({ sort })}
          />
        </div>
        {products.isError ? (
          <CompLoadError onRetry={products.refetch} />
        ) : (
          <CompTable
            loading={products.isPending || products.isPlaceholderData}
            columns={columnProducts({
              categoryNames,
              publishingId,
              onEdit: (product) => navigate(`/products/${product.id}`),
              onTogglePublished: togglePublished,
              onRemove: (product) => confirmRemove(product),
            })}
            dataSource={products.data?.data}
            expandable={{ expandedRowRender: renderVariants, rowExpandable: (product) => product.option_name !== '' }}
            emptyText={translate('product', 'empty')}
            minWidth={960}
            paging={{
              ...params,
              total: products.data?.meta.total,
              onChange: (page, options) => change({ page }, options),
            }}
          />
        )}
      </CompCard>
    </>
  );
}
