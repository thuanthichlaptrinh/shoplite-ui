import { formatPrice, cn } from '@repo/shared';
import { CompImage, CompButton } from '@repo/ui';
import { Checkbox } from 'antd';
import { Link } from 'react-router';
import { CompQuantityInput } from '@/components/common/comp-quantity-input';
import { isAvailable } from '@/lib/cart-summary';
import type { TypeCartLine } from '@/lib/hooks/cart/use-cart-lines';
import { MAX_QUANTITY, useCartStore } from '@/lib/store/cart-store';
import { translate } from '@/locales/translate';

type CompCartRowProps = {
  line: TypeCartLine;
  checked: boolean;
  onCheck: (checked: boolean) => void;
};

/** Same columns as the header row in the cart page. */
export const CART_GRID = 'lg:grid lg:grid-cols-[1fr_9rem_9rem_9rem_5rem] lg:items-center lg:gap-4';

export function CompCartRow({ line, checked, onCheck }: CompCartRowProps) {
  const { product, variant, quantity } = line;
  const available = isAvailable(line);
  const { setQuantity, remove } = useCartStore.getState();

  return (
    <li className={cn('border-t border-(--app-border) px-5 py-4 text-sm', CART_GRID)}>
      <div className="flex min-w-0 items-center gap-3">
        <Checkbox
          checked={checked}
          disabled={!available}
          aria-label={translate('cart', 'select_item', { name: product.name })}
          onChange={(event) => onCheck(event.target.checked)}
        />
        <Link to={`/products/${product.id}`} className="shrink-0">
          <CompImage src={variant.image_url} alt="" className="size-20" />
        </Link>
        <div className="min-w-0">
          <Link
            to={`/products/${product.id}`}
            className="line-clamp-2 text-(--app-text-strong) hover:text-(--app-primary)"
          >
            {product.name}
          </Link>
          <p className="pt-1 text-(--app-text-muted)">{translate('cart', 'variant', { name: variant.name })}</p>
          {available ? null : (
            <p className="pt-1 text-(--app-primary)">
              {variant.stock > 0
                ? translate('cart', 'unavailable', { count: variant.stock })
                : translate('product', 'sold_out')}
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-3 pl-7 lg:contents">
        <span className="hidden text-center lg:block">{formatPrice(variant.price)}</span>
        <div className="text-center">
          <CompQuantityInput
            value={quantity}
            max={Math.min(variant.stock, MAX_QUANTITY)}
            disabled={variant.stock === 0}
            onChange={(next) => setQuantity(variant.id, next)}
          />
        </div>
        <span className="text-center text-(--app-primary)">{formatPrice(variant.price * quantity)}</span>
        <CompButton type="text" onClick={() => remove([variant.id])}>
          {translate('cart', 'remove')}
        </CompButton>
      </div>
    </li>
  );
}
