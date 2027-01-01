import { CompLoadError } from '@repo/ui';
import { useLocale } from '@repo/shared';
import { Breadcrumb, Result, Spin } from 'antd';
import { ApiError } from '@repo/api';
import { useState } from 'react';
import { Link } from 'react-router';
import { CompProductGallery } from '@/components/product/comp-product-gallery';
import { CompProductGrid } from '@/components/product/comp-product-grid';
import { CompProductPurchase } from '@/components/product/comp-product-purchase';
import { CompShopCard } from '@/components/product/comp-shop-card';
import { DEFAULT_SORT } from '@/config/query-setting';
import { FEATURES } from '@/config/features';
import { useCategories } from '@/lib/hooks/product/use-categories';
import { useProductDetail } from '@/lib/hooks/product/use-product-detail';
import { useProductList } from '@/lib/hooks/product/use-product-list';
import { translate } from '@/locales/translate';
import NotFoundPage from '@/routes/error/not-found';
import type { TypeProductDetail, TypeVariant } from '@/types/type-product';
import type { Route } from './+types/product-detail';

const RELATED_PRODUCTS = 7;
const RELATED_SHOWN = 6;
const SECTION_TITLE = 'bg-(--app-bg-subtle) p-4 text-lg uppercase';

export default function ProductDetailPage({ params }: Route.ComponentProps) {
  useLocale();
  return FEATURES.productDetail ? <ProductPage id={Number(params.id)} /> : <NotReady />;
}

/** Until GET /buyer/products/{id} exists. */
function NotReady() {
  return (
    <Result
      title={translate('product', 'not_ready')}
      subTitle={translate('product', 'not_ready_hint')}
      extra={<Link to="/search">{translate('product', 'keep_browsing')}</Link>}
    />
  );
}

function ProductPage({ id }: { id: number }) {
  const product = useProductDetail(id);

  if (product.error instanceof ApiError && product.error.status === 404) {
    return <NotFoundPage />;
  }
  if (product.isError) {
    return <CompLoadError onRetry={product.refetch} />;
  }
  if (!product.data) {
    return <Spin className="block! py-40 text-center" />;
  }
  // The key drops the chosen variant and quantity when a related product is opened.
  return <ProductDetail key={id} product={product.data.data} />;
}

function ProductDetail({ product }: { product: TypeProductDetail }) {
  const [variant, setVariant] = useState<TypeVariant>();
  const related = useProductList({
    page: 1,
    per_page: RELATED_PRODUCTS,
    sort: DEFAULT_SORT,
    category_id: product.category_id,
  });
  const relatedProducts = related.data?.data.filter((item) => item.id !== product.id).slice(0, RELATED_SHOWN);
  const category = useCategories().data?.data.find((item) => item.id === product.category_id)?.name;

  return (
    <div className="flex flex-col gap-4 pt-5">
      <Breadcrumb
        items={[
          { title: <Link to="/">{translate('common', 'app_name')}</Link> },
          { title: <Link to={`/search?category_id=${product.category_id}`}>{category}</Link> },
          { title: product.name },
        ]}
      />
      <section className="flex flex-col gap-8 bg-(--app-bg-card) p-4 lg:flex-row">
        <CompProductGallery
          images={product.images}
          name={product.name}
          variantImage={variant?.image_url}
          onSelectImage={() => setVariant(undefined)}
        />
        <CompProductPurchase product={product} variant={variant} onVariantChange={setVariant} />
      </section>
      <CompShopCard shop={product.shop} />
      <section className="bg-(--app-bg-card) p-4">
        <h2 className={SECTION_TITLE}>{translate('product', 'details')}</h2>
        <dl className="grid grid-cols-[8rem_1fr] gap-y-4 p-4 text-sm">
          {product.attributes.map((attribute) => (
            <div key={attribute.name} className="contents">
              <dt className="text-(--app-text-muted)">{attribute.name}</dt>
              <dd>{attribute.value}</dd>
            </div>
          ))}
        </dl>
        <h2 className={SECTION_TITLE}>{translate('product', 'description')}</h2>
        <p className="p-4 text-sm leading-6 whitespace-pre-line">{product.description}</p>
      </section>
      {relatedProducts?.length ? (
        <section>
          <h2 className="pb-3 text-base text-(--app-text-muted) uppercase">{translate('product', 'related')}</h2>
          <CompProductGrid products={relatedProducts} />
        </section>
      ) : null}
    </div>
  );
}
