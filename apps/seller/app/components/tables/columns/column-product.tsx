import { formatDateTime, formatNumber, formatPrice } from '@repo/shared';
import { CompIconAction, CompImage, CompStatus } from '@repo/ui';
import { Tooltip, type TableColumnsType } from 'antd';
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { priceRange } from '@/lib/price-range';
import { LOW_STOCK, productStatus, totalStock } from '@/lib/product-status';
import { translate } from '@/locales/translate';
import type { TypeProduct, TypeVariant } from '@/types/type-product';

type Options = {
  categoryNames: Map<number, string>;
  publishingId: number | null;
  onEdit: (product: TypeProduct) => void;
  onTogglePublished: (product: TypeProduct) => void;
  onRemove: (product: TypeProduct) => void;
};

const renderStock = (stock: number) => (
  <span className={stock <= LOW_STOCK ? 'font-medium text-(--app-primary)' : undefined}>{formatNumber(stock)}</span>
);

export function columnProducts(options: Options): TableColumnsType<TypeProduct> {
  const { categoryNames, publishingId, onEdit, onTogglePublished, onRemove } = options;
  return [
    {
      title: translate('product', 'column_product'),
      key: 'product',
      render: (_, product) => (
        <div className="flex items-center gap-3">
          <CompImage src={product.images[0]} alt="" className="size-14 shrink-0 rounded-md" />
          <div className="min-w-0">
            <Link
              to={`/products/${product.id}`}
              className="line-clamp-2 font-medium text-(--app-text-strong) hover:text-(--app-primary)"
            >
              {product.name}
            </Link>
            <p className="pt-0.5 text-xs text-(--app-text-muted)">
              {categoryNames.get(product.category_id)}
              {product.option_name
                ? ` · ${translate('product', 'variant_count', { count: product.variants.length })}`
                : ''}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: translate('product', 'column_price'),
      key: 'price',
      width: 190,
      render: (_, product) => priceRange(product.variants.map((variant) => variant.price)),
    },
    {
      title: translate('product', 'column_stock'),
      key: 'stock',
      width: 80,
      align: 'right',
      render: (_, product) => renderStock(totalStock(product)),
    },
    {
      title: translate('product', 'column_sold'),
      dataIndex: 'sold_count',
      width: 90,
      align: 'right',
      render: formatNumber,
    },
    {
      title: translate('product', 'column_status'),
      key: 'status',
      width: 150,
      render: (_, product) => (
        <>
          <Tooltip title={product.is_hidden ? translate('product', 'hidden_hint') : null}>
            <span>
              <CompStatus {...productStatus(product)} />
            </span>
          </Tooltip>
          <p className="pt-1 text-xs text-(--app-text-muted)">{formatDateTime(product.updated_at)}</p>
        </>
      ),
    },
    {
      title: translate('common', 'actions'),
      key: 'actions',
      width: 130,
      render: (_, product) => {
        const isPublished = product.status === 'PUBLISHED';
        return (
          <div className="flex">
            <CompIconAction
              icon={Pencil}
              label={translate('common', 'edit')}
              target={product.name}
              onClick={() => onEdit(product)}
            />
            <CompIconAction
              icon={isPublished ? EyeOff : Eye}
              label={translate('product', isPublished ? 'unpublish' : 'publish')}
              target={product.name}
              loading={product.id === publishingId}
              disabled={product.is_hidden}
              onClick={() => onTogglePublished(product)}
            />
            <CompIconAction
              danger
              icon={Trash2}
              label={translate('common', 'delete')}
              target={product.name}
              onClick={() => onRemove(product)}
            />
          </div>
        );
      },
    },
  ];
}

/** Shown when a product row is opened. */
export const columnVariants = (): TableColumnsType<TypeVariant> => [
  { title: translate('product', 'variant_name'), dataIndex: 'name' },
  { title: translate('product', 'sku'), dataIndex: 'sku', width: 200 },
  { title: translate('product', 'price'), dataIndex: 'price', width: 150, align: 'right', render: formatPrice },
  { title: translate('product', 'stock'), dataIndex: 'stock', width: 100, align: 'right', render: renderStock },
  {
    title: translate('product', 'column_status'),
    dataIndex: 'is_active',
    width: 150,
    render: (isActive: boolean) => (
      <CompStatus
        tone={isActive ? 'success' : 'neutral'}
        label={translate('product', isActive ? 'status_selling' : 'unpublish')}
      />
    ),
  },
];
