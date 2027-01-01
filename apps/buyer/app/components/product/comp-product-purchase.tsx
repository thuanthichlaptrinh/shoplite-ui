import { ShoppingCart, Truck } from 'lucide-react';
import { formatCount, formatPrice, cn } from '@repo/shared';
import { CompImage, CompButton } from '@repo/ui';
import { App, Rate } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CompQuantityInput } from '@/components/common/comp-quantity-input';
import { getDiscount } from '@/lib/get-discount';
import { MAX_QUANTITY, useCartStore } from '@/lib/store/cart-store';
import { translate } from '@/locales/translate';
import type { TypeProductDetail, TypeVariant } from '@/types/type-product';

type CompProductPurchaseProps = {
  product: TypeProductDetail;
  variant: TypeVariant | undefined;
  onVariantChange: (variant: TypeVariant | undefined) => void;
};

/** "₫1.000 - ₫2.000" while nothing is chosen and the prices differ. */
function priceLabel(product: TypeProductDetail, variant: TypeVariant | undefined): string {
  if (variant) {
    return formatPrice(variant.price);
  }
  const highest = Math.max(...product.variants.map((item) => item.price));
  return highest > product.price
    ? `${formatPrice(product.price)} - ${formatPrice(highest)}`
    : formatPrice(product.price);
}

export function CompProductPurchase({ product, variant, onVariantChange }: CompProductPurchaseProps) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [showMissing, setShowMissing] = useState(false);

  const stock = variant?.stock ?? product.variants.reduce((sum, item) => sum + item.stock, 0);
  const maxQuantity = Math.min(stock, MAX_QUANTITY);
  const chooseMessage = translate('product', 'choose_first', { option: product.option_name.toLowerCase() });
  const discount = getDiscount(product);

  const handleVariant = (next: TypeVariant) => {
    onVariantChange(next.id === variant?.id ? undefined : next);
    setShowMissing(false);
    setQuantity((current) => Math.min(current, Math.max(next.stock, 1)));
  };

  const handleAdd = (goToCart: boolean) => {
    if (!variant) {
      setShowMissing(true);
      return;
    }
    const item = { product_id: product.id, variant_id: variant.id, quantity };
    const added = useCartStore.getState().add(item, variant.stock);
    if (goToCart) {
      navigate('/cart', { state: { selected: variant.id } });
    } else if (added) {
      message.success(translate('product', 'added'));
    } else {
      message.warning(translate('product', 'cart_limit'));
    }
  };

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <h1 className="text-xl font-medium">{product.name}</h1>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
        <span className="flex items-center gap-2 text-(--app-primary)">
          <span className="text-base underline">{product.rating.toFixed(1)}</span>
          <Rate disabled allowHalf value={product.rating} className="text-sm! text-(--app-primary)!" />
        </span>
        <span className="border-l border-(--app-border) pl-4">
          <span className="text-base">{formatCount(product.review_count)}</span>{' '}
          <span className="text-(--app-text-muted)">{translate('product', 'reviews')}</span>
        </span>
        <span className="border-l border-(--app-border) pl-4">
          <span className="text-base">{formatCount(product.sold_count)}</span>{' '}
          <span className="text-(--app-text-muted)">{translate('product', 'sold')}</span>
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 bg-(--app-bg-subtle) px-5 py-4">
        {variant ? null : (
          <span className="text-(--app-text-muted) line-through">{formatPrice(product.original_price)}</span>
        )}
        <span className="text-3xl font-medium text-(--app-primary)">{priceLabel(product, variant)}</span>
        {discount > 0 ? (
          <span className="rounded-xs bg-(--app-primary) px-1 py-0.5 text-xs font-bold text-(--app-on-primary)">
            -{discount}%
          </span>
        ) : null}
      </div>
      <dl className="grid grid-cols-[5.5rem_1fr] items-center gap-y-6 text-sm sm:px-5">
        <dt className="text-(--app-text-muted)">{translate('product', 'shipping')}</dt>
        <dd className="flex items-center">
          <Truck className="mr-2 size-5 text-(--app-success)" />
          {translate('product', 'free_shipping')}
        </dd>
        <dt className="self-start pt-2 text-(--app-text-muted)">{product.option_name}</dt>
        <dd className={showMissing ? '-m-2 bg-(--app-primary-soft) p-2' : undefined}>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === variant?.id}
                disabled={item.stock === 0}
                onClick={() => handleVariant(item)}
                className={cn(
                  'flex min-h-10 min-w-20 cursor-pointer items-center justify-center gap-2 border bg-(--app-bg-card) px-3 disabled:cursor-not-allowed disabled:opacity-40',
                  item.id === variant?.id
                    ? 'border-(--app-primary) text-(--app-primary)'
                    : 'border-(--app-border) hover:border-(--app-primary) hover:text-(--app-primary)',
                )}
              >
                {item.image_url === product.image_url ? null : (
                  <CompImage src={item.image_url} alt="" className="size-6" />
                )}
                {item.name}
              </button>
            ))}
          </div>
          {showMissing ? (
            <p role="alert" className="pt-2 text-(--app-primary)">
              {chooseMessage}
            </p>
          ) : null}
        </dd>
        <dt className="text-(--app-text-muted)">{translate('product', 'quantity')}</dt>
        <dd className="flex flex-wrap items-center gap-4">
          <CompQuantityInput value={quantity} max={maxQuantity} disabled={stock === 0} onChange={setQuantity} />
          <span className="text-(--app-text-muted)">
            {stock > 0 ? translate('product', 'in_stock', { count: stock }) : translate('product', 'sold_out')}
          </span>
        </dd>
      </dl>
      <div className="flex flex-wrap gap-4 sm:px-5">
        <CompButton
          size="large"
          color="primary"
          variant="outlined"
          className="h-12! bg-(--app-primary-soft)!"
          icon={<ShoppingCart className="size-4" />}
          disabled={stock === 0}
          onClick={() => handleAdd(false)}
        >
          {translate('product', 'add_to_cart')}
        </CompButton>
        <CompButton
          size="large"
          type="primary"
          className="h-12! min-w-40"
          disabled={stock === 0}
          onClick={() => handleAdd(true)}
        >
          {translate('product', 'buy_now')}
        </CompButton>
      </div>
    </div>
  );
}
