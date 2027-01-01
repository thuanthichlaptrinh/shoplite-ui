import type {
  TypeProduct,
  TypeProductListParams,
  TypeProductSaveRequest,
  TypeProductSort,
  TypeProductTab,
  TypeStockOverview,
} from '@/types/type-product';
import { LOW_STOCK, totalStock } from '@/lib/product-status';
import { db } from './db';
import { failField, failRule, notFound, staleVersion } from './fail';

const IN_TAB: Record<TypeProductTab, (product: TypeProduct) => boolean> = {
  all: () => true,
  selling: (product) => product.status === 'PUBLISHED' && !product.is_hidden && totalStock(product) > 0,
  sold_out: (product) => product.status === 'PUBLISHED' && !product.is_hidden && totalStock(product) === 0,
  draft: (product) => product.status === 'DRAFT' && !product.is_hidden,
  hidden: (product) => product.is_hidden,
};

const COMPARE: Record<TypeProductSort, (a: TypeProduct, b: TypeProduct) => number> = {
  '-updated_at': (a, b) => b.updated_at.localeCompare(a.updated_at),
  name: (a, b) => a.name.localeCompare(b.name, 'vi'),
  '-sold_count': (a, b) => b.sold_count - a.sold_count,
  stock: (a, b) => totalStock(a) - totalStock(b),
};

export function listProducts({ page, per_page, tab, sort, keyword, category_id }: TypeProductListParams) {
  const needle = keyword?.toLowerCase();
  const matches = db.products
    .filter(
      (product) =>
        IN_TAB[tab](product) &&
        (category_id === undefined || product.category_id === category_id) &&
        (!needle ||
          product.name.toLowerCase().includes(needle) ||
          product.variants.some((variant) => variant.sku.toLowerCase().includes(needle))),
    )
    .sort(COMPARE[sort]);
  return {
    data: matches.slice((page - 1) * per_page, page * per_page),
    meta: { total: matches.length, page, per_page, total_pages: Math.ceil(matches.length / per_page) },
  };
}

export function countProducts(): Record<TypeProductTab, number> {
  const count = (tab: TypeProductTab) => db.products.filter(IN_TAB[tab]).length;
  return {
    all: count('all'),
    selling: count('selling'),
    sold_out: count('sold_out'),
    draft: count('draft'),
    hidden: count('hidden'),
  };
}

export function stockOverview(): TypeStockOverview {
  const published = db.products.filter((product) => product.status === 'PUBLISHED' && !product.is_hidden);
  const stocks = published.map(totalStock);
  return {
    value: published
      .flatMap((product) => product.variants)
      .reduce((sum, variant) => sum + (variant.is_active ? variant.price * variant.stock : 0), 0),
    in_stock: stocks.filter((stock) => stock > LOW_STOCK).length,
    low_stock: stocks.filter((stock) => stock > 0 && stock <= LOW_STOCK).length,
    sold_out: stocks.filter((stock) => stock === 0).length,
  };
}

export function findProduct(id: number): TypeProduct {
  const product = db.products.find((item) => item.id === id);
  if (!product) {
    throw notFound();
  }
  return product;
}

function replaceProduct(next: TypeProduct): TypeProduct {
  db.products = [next, ...db.products.filter((item) => item.id !== next.id)];
  return next;
}

/** PRD-13: a sku is unique within the shop. */
function assertSkus(payload: TypeProductSaveRequest, productId?: number): void {
  const others = new Set(
    db.products.filter((item) => item.id !== productId).flatMap((item) => item.variants.map((variant) => variant.sku)),
  );
  payload.variants.forEach((variant, index) => {
    const repeated = payload.variants.findIndex((other) => other.sku === variant.sku) !== index;
    if (variant.sku && (repeated || others.has(variant.sku))) {
      throw failField(`variants.${index}.sku`, 'validation.unique');
    }
  });
}

function toVariants(payload: TypeProductSaveRequest, current?: TypeProduct): TypeProduct['variants'] {
  return payload.variants.map((variant) => {
    const existing = current?.variants.find((item) => item.id === variant.id);
    return { ...variant, id: existing?.id ?? db.nextId++, is_sold: existing?.is_sold ?? false };
  });
}

export function createProduct(payload: TypeProductSaveRequest): TypeProduct {
  assertSkus(payload);
  return replaceProduct({
    ...payload,
    id: db.nextId++,
    variants: toVariants(payload),
    status: 'DRAFT',
    is_hidden: false,
    sold_count: 0,
    lock_version: 0,
    updated_at: new Date().toISOString(),
  });
}

function touch(product: TypeProduct, changes: Partial<TypeProduct>): TypeProduct {
  return replaceProduct({
    ...product,
    ...changes,
    lock_version: product.lock_version + 1,
    updated_at: new Date().toISOString(),
  });
}

export function updateProduct(id: number, payload: TypeProductSaveRequest, lockVersion: number): TypeProduct {
  const product = findProduct(id);
  assertSkus(payload, id);
  const removedSold = product.variants.some(
    (variant) => variant.is_sold && !payload.variants.some((other) => other.id === variant.id),
  );
  if (removedSold) {
    throw failRule('id', 'variant_has_orders');
  }
  if (product.lock_version !== lockVersion) {
    throw staleVersion();
  }
  return touch(product, { ...payload, variants: toVariants(payload, product) });
}

export function setPublished(id: number, published: boolean): TypeProduct {
  const product = findProduct(id);
  if (published && product.images.length === 0) {
    throw failRule('images', 'image_required');
  }
  if (published && !product.variants.some((variant) => variant.is_active)) {
    throw failRule('id', 'variant_required');
  }
  return touch(product, { status: published ? 'PUBLISHED' : 'DRAFT' });
}

export function deleteProduct(id: number, lockVersion: number): void {
  const product = findProduct(id);
  if (product.lock_version !== lockVersion) {
    throw staleVersion();
  }
  db.products = db.products.filter((item) => item.id !== id);
}
