import { ShoppingCart, Store } from 'lucide-react';
import { formatPrice, useLocale } from '@repo/shared';
import { Button, Checkbox, Empty, Spin } from 'antd';
import { useState } from 'react';
import { Link, useLocation } from 'react-router';
import { CART_GRID, CompCartRow } from '@/components/cart/comp-cart-row';
import { CompLoadError } from '@/components/common/comp-load-error';
import { groupByShop, isAvailable, sumLines } from '@/lib/cart-summary';
import { useCartLines, type TypeCartLine } from '@/lib/hooks/cart/use-cart-lines';
import { useComingSoon } from '@/lib/hooks/ui/use-coming-soon';
import { useCartStore } from '@/lib/store/cart-store';
import { translate } from '@/locales/translate';

const idsOf = (lines: TypeCartLine[]) => lines.map((line) => line.variant.id);

export default function CartPage() {
  useLocale();
  const { lines, isPending, isError, refetch } = useCartLines();
  const showComingSoon = useComingSoon();
  // "Buy now" arrives with its variant already ticked.
  const bought = (useLocation().state as { selected?: number } | null)?.selected;
  const [checkedIds, setCheckedIds] = useState<number[]>(bought ? [bought] : []);

  if (isError) {
    return <CompLoadError onRetry={refetch} />;
  }
  if (isPending) {
    return <Spin className="block! py-40 text-center" />;
  }
  if (lines.length === 0) {
    return (
      <Empty
        className="py-24!"
        image={<ShoppingCart className="mx-auto size-24 stroke-1 text-(--app-text-muted)" />}
        description={translate('cart', 'empty')}
      >
        <Link to="/">
          <Button type="primary" tabIndex={-1}>
            {translate('cart', 'shop_now')}
          </Button>
        </Link>
      </Empty>
    );
  }

  const buyable = lines.filter(isAvailable);
  // Derived from the lines, so a removed or sold-out line can never stay selected.
  const selected = buyable.filter((line) => checkedIds.includes(line.variant.id));
  const total = sumLines(selected);

  const toggle = (ids: number[], checked: boolean) =>
    setCheckedIds((current) => [...current.filter((id) => !ids.includes(id)), ...(checked ? ids : [])]);

  const renderSelectAll = (group: TypeCartLine[], label: string, text?: string) => {
    const available = group.filter(isAvailable);
    const count = available.filter((line) => selected.includes(line)).length;
    return (
      <Checkbox
        aria-label={label}
        disabled={available.length === 0}
        checked={count > 0 && count === available.length}
        indeterminate={count > 0 && count < available.length}
        onChange={(event) => toggle(idsOf(available), event.target.checked)}
      >
        {text}
      </Checkbox>
    );
  };
  const selectAllText = translate('cart', 'select_all', { count: lines.length });

  return (
    <div className="flex flex-col gap-3 pt-5">
      <h1 className="text-xl">{translate('cart', 'title')}</h1>
      <div className={`hidden bg-(--app-bg-card) px-5 py-4 text-sm text-(--app-text-muted) ${CART_GRID}`}>
        <span>{translate('cart', 'product')}</span>
        <span className="text-center">{translate('cart', 'unit_price')}</span>
        <span className="text-center">{translate('cart', 'quantity')}</span>
        <span className="text-center">{translate('cart', 'amount')}</span>
        <span className="text-center">{translate('cart', 'action')}</span>
      </div>
      {groupByShop(lines).map(({ shop, lines: shopLines }) => (
        <section key={shop.id} className="bg-(--app-bg-card)">
          <h2 className="flex items-center gap-3 px-5 py-4 text-sm font-medium">
            {renderSelectAll(shopLines, translate('cart', 'select_shop', { name: shop.name }))}
            <Store className="size-4" />
            {shop.name}
          </h2>
          <ul>
            {shopLines.map((line) => (
              <CompCartRow
                key={line.variant.id}
                line={line}
                checked={selected.includes(line)}
                onCheck={(checked) => toggle([line.variant.id], checked)}
              />
            ))}
          </ul>
        </section>
      ))}
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-x-5 gap-y-3 bg-(--app-bg-card) px-5 py-4 shadow-[0_-4px_10px_rgb(0_0_0/0.06)]">
        {renderSelectAll(lines, selectAllText, selectAllText)}
        <Button
          type="text"
          disabled={selected.length === 0}
          onClick={() => useCartStore.getState().remove(idsOf(selected))}
        >
          {translate('cart', 'remove_selected')}
        </Button>
        <div className="ml-auto flex flex-wrap items-center gap-4">
          <span>{translate('cart', 'total', { count: total.quantity })}</span>
          <span className="text-2xl text-(--app-primary)">{formatPrice(total.amount)}</span>
          <Button
            type="primary"
            size="large"
            className="min-w-44"
            disabled={buyable.length === 0 || selected.length === 0}
            onClick={showComingSoon}
          >
            {translate('cart', 'checkout')}
          </Button>
        </div>
      </div>
    </div>
  );
}
