import { formatNumber, formatPrice, percentChange } from '@repo/shared';
import { CompChange, CompImage } from '@repo/ui';
import type { TableColumnsType } from 'antd';
import { Link } from 'react-router';
import { translate } from '@/locales/translate';
import type { TypeProductPerformance } from '@/types/type-dashboard';

const renderWithChange = (text: string, current: number, previous: number) => (
  <div>
    <p className="font-medium">{text}</p>
    <p className="text-xs">
      <CompChange value={percentChange(current, previous)} />
    </p>
  </div>
);

export const columnProductPerformance = (): TableColumnsType<TypeProductPerformance> => [
  {
    title: translate('product', 'column_product'),
    key: 'product',
    render: (_, product) => (
      <div className="flex items-center gap-3">
        <CompImage src={product.image_url} alt="" className="size-11 shrink-0 rounded-lg" />
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 font-medium text-(--app-text-strong) hover:text-(--app-primary)"
        >
          {product.name}
        </Link>
      </div>
    ),
  },
  {
    title: translate('dashboard', 'column_sold'),
    dataIndex: 'quantity',
    width: 110,
    sorter: (a, b) => a.quantity - b.quantity,
    render: (_, product) =>
      renderWithChange(formatNumber(product.quantity), product.quantity, product.previous_quantity),
  },
  {
    title: translate('dashboard', 'column_revenue'),
    dataIndex: 'revenue',
    width: 150,
    sorter: (a, b) => a.revenue - b.revenue,
    render: (_, product) => renderWithChange(formatPrice(product.revenue), product.revenue, product.previous_revenue),
  },
  {
    title: translate('dashboard', 'column_stock'),
    dataIndex: 'stock',
    width: 110,
    sorter: (a, b) => (a.stock ?? 0) - (b.stock ?? 0),
    render: (stock: number | null) => (stock === null ? '–' : formatNumber(stock)),
  },
];
