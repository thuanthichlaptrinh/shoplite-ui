import { formatPrice } from '@repo/shared';
import { CompOverviewStrip } from '@repo/ui';
import { Wallet } from 'lucide-react';
import { useStockOverview } from '@/lib/hooks/product/use-stock-overview';
import { translate } from '@/locales/translate';

/** Value of the goods in stock, and how many published products are fine, running low or sold out. */
export function CompStockOverview() {
  const stock = useStockOverview().data?.data;

  return (
    <CompOverviewStrip
      icon={Wallet}
      label={translate('product', 'stock_value')}
      value={stock ? formatPrice(stock.value) : '–'}
      totalLabel={translate('product', 'stock_products')}
      parts={[
        { label: translate('product', 'stock_enough'), count: stock?.in_stock ?? 0, color: 'success' },
        { label: translate('product', 'stock_low'), count: stock?.low_stock ?? 0, color: 'warning' },
        { label: translate('product', 'status_sold_out'), count: stock?.sold_out ?? 0, color: 'danger' },
      ]}
    />
  );
}
