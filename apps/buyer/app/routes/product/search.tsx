import { CompLoadError, CompButton, usePageInRange } from '@repo/ui';
import { useLocale } from '@repo/shared';
import { SlidersHorizontal } from 'lucide-react';
import { Drawer, Empty, Pagination } from 'antd';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CompProductFilter } from '@/components/product/comp-product-filter';
import { CompProductGrid } from '@/components/product/comp-product-grid';
import { CompSortBar } from '@/components/product/comp-sort-bar';
import { useProductList } from '@/lib/hooks/product/use-product-list';
import { parseProductSearch, updateProductSearch } from '@/lib/search-params';
import { translate } from '@/locales/translate';
import type { TypeProductListParams } from '@/types/type-product';

export default function SearchPage() {
  useLocale();
  const [search, setSearch] = useSearchParams();
  const [filterOpen, setFilterOpen] = useState(false);
  const params = parseProductSearch(search);
  const products = useProductList(params);
  const meta = products.data?.meta;

  const handleChange = (changes: Partial<Omit<TypeProductListParams, 'per_page'>>) => {
    setSearch(updateProductSearch(search, changes));
    setFilterOpen(false);
  };
  usePageInRange({
    page: params.page,
    per_page: params.per_page,
    total: products.isPlaceholderData ? undefined : meta?.total,
    onLeave: (page) => setSearch(updateProductSearch(search, { page }), { replace: true }),
  });
  const filter = <CompProductFilter params={params} onChange={handleChange} />;

  return (
    <div className="flex gap-5 pt-6">
      {/* Stays under the 7.75rem header while the products scroll, and scrolls by itself when it is taller. */}
      <aside className="sticky top-31 -mt-6 hidden max-h-[calc(100dvh-7.75rem)] w-52 shrink-0 self-start overflow-y-auto overscroll-contain py-6 pr-4 [scrollbar-width:thin] lg:block">
        {filter}
      </aside>
      <Drawer
        open={filterOpen}
        placement="left"
        title={translate('search', 'filters')}
        onClose={() => setFilterOpen(false)}
      >
        {filter}
      </Drawer>
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        {params.keyword ? (
          <h1 className="text-base">{translate('search', 'result_for', { keyword: params.keyword })}</h1>
        ) : null}
        <CompButton
          className="self-start lg:hidden!"
          icon={<SlidersHorizontal className="size-4" />}
          onClick={() => setFilterOpen(true)}
        >
          {translate('search', 'filters')}
        </CompButton>
        <CompSortBar
          sort={params.sort}
          page={params.page}
          totalPages={meta?.total_pages ?? 0}
          onSortChange={(sort) => handleChange({ sort })}
          onPageChange={(page) => handleChange({ page })}
        />
        {products.isError ? <CompLoadError onRetry={products.refetch} /> : null}
        {products.data?.data.length === 0 ? (
          <Empty
            className="py-20!"
            description={
              <>
                <p className="text-base">{translate('search', 'empty')}</p>
                <p className="text-(--app-text-muted)">{translate('search', 'empty_hint')}</p>
              </>
            }
          />
        ) : null}
        {products.isError ? null : <CompProductGrid size="narrow" products={products.data?.data} />}
        {meta && meta.total_pages > 1 ? (
          <Pagination
            className="py-5"
            align="center"
            current={params.page}
            pageSize={params.per_page}
            total={meta.total}
            showSizeChanger={false}
            onChange={(page) => handleChange({ page })}
          />
        ) : null}
      </div>
    </div>
  );
}
