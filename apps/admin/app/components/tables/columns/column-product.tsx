import { formatDateTime, formatNumber, formatPrice } from '@repo/shared';
import { CompIconAction, CompImage, CompStatus } from '@repo/ui';
import type { TableColumnsType } from 'antd';
import { Eye, EyeOff } from 'lucide-react';
import { translate } from '@/locales/translate';
import type { TypeProduct } from '@/types/type-product';

type Options = {
  canModerate: boolean;
  changingId: number | null;
  onToggleHidden: (product: TypeProduct) => void;
};

export function columnProducts({ canModerate, changingId, onToggleHidden }: Options): TableColumnsType<TypeProduct> {
  return [
    {
      title: translate('product', 'column_product'),
      key: 'product',
      render: (_, product) => (
        <div className="flex items-center gap-3">
          <CompImage src={product.image_url} alt="" className="size-14 shrink-0 rounded-md" loading="lazy" />
          <div className="min-w-0">
            <p className="line-clamp-2 font-medium">{product.name}</p>
            <p className="pt-0.5 text-xs text-(--app-text-muted)">{product.category_name}</p>
          </div>
        </div>
      ),
    },
    { title: translate('product', 'column_shop'), dataIndex: 'shop_name', width: 180 },
    {
      title: translate('product', 'column_price'),
      dataIndex: 'price',
      width: 130,
      align: 'right',
      render: formatPrice,
    },
    {
      title: translate('product', 'column_stock'),
      dataIndex: 'stock',
      width: 90,
      align: 'right',
      render: (stock: number) =>
        stock === 0 ? <span className="font-medium text-(--app-danger)">0</span> : formatNumber(stock),
    },
    {
      title: translate('product', 'column_sold'),
      dataIndex: 'sold_count',
      width: 100,
      align: 'right',
      render: formatNumber,
    },
    {
      title: translate('product', 'column_status'),
      key: 'status',
      width: 150,
      render: (_, product) => (
        <>
          <CompStatus
            tone={product.is_hidden ? 'danger' : 'success'}
            label={translate('product', product.is_hidden ? 'tab_hidden' : 'tab_visible')}
          />
          <p className="pt-1 text-xs text-(--app-text-muted)">{formatDateTime(product.updated_at)}</p>
        </>
      ),
    },
    ...(canModerate
      ? [
          {
            title: translate('category', 'actions'),
            key: 'actions',
            width: 100,
            render: (_: unknown, product: TypeProduct) => (
              <CompIconAction
                danger={!product.is_hidden}
                icon={product.is_hidden ? Eye : EyeOff}
                label={translate('product', product.is_hidden ? 'unhide' : 'hide')}
                target={product.name}
                loading={product.id === changingId}
                onClick={() => onToggleHidden(product)}
              />
            ),
          },
        ]
      : []),
  ];
}
