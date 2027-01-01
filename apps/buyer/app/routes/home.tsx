import { CompLoadError } from '@repo/ui';
import { useLocale } from '@repo/shared';
import { Empty } from 'antd';
import { Link } from 'react-router';
import { CompFlashSale } from '@/components/home/comp-flash-sale';
import { CompHomeBanner } from '@/components/home/comp-home-banner';
import { CompHomeCategories } from '@/components/home/comp-home-categories';
import { CompProductGrid } from '@/components/product/comp-product-grid';
import { FEATURES } from '@/config/features';
import { DEFAULT_SORT, HOME_PRODUCTS } from '@/config/query-setting';
import { useProductList } from '@/lib/hooks/product/use-product-list';
import { translate } from '@/locales/translate';

export default function HomePage() {
  useLocale();
  const products = useProductList({ page: 1, per_page: HOME_PRODUCTS, sort: DEFAULT_SORT });

  return (
    <div className="flex flex-col gap-5 pt-4">
      <CompHomeBanner />
      <CompHomeCategories />
      {FEATURES.flashSale ? <CompFlashSale /> : null}
      <section>
        <h2 className="mb-2 border-b-4 border-(--app-primary) bg-(--app-bg-card) py-4 text-center text-base font-medium text-(--app-primary) uppercase lg:sticky lg:top-30 lg:z-10">
          {translate('home', 'suggestions')}
        </h2>
        {products.isError ? (
          <CompLoadError onRetry={products.refetch} />
        ) : (
          <CompProductGrid products={products.data?.data} />
        )}
        {products.data?.data.length === 0 ? (
          <Empty className="py-10!" description={translate('home', 'empty')} />
        ) : null}
        <div className="pt-5 text-center">
          <Link
            to="/search"
            className="inline-block w-full max-w-96 border border-(--app-border) bg-(--app-bg-card) py-2.5 text-(--app-text-strong) hover:bg-(--app-bg-subtle) hover:text-(--app-text-strong)"
          >
            {translate('common', 'see_more')}
          </Link>
        </div>
      </section>
    </div>
  );
}
