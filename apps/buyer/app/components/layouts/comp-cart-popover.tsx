import { ShoppingCart } from 'lucide-react';
import { formatPrice } from '@repo/shared';
import { CompImage, CompButton } from '@repo/ui';
import { Badge, Empty, Popover } from 'antd';
import { Link } from 'react-router';
import { useCartLines } from '@/lib/hooks/cart/use-cart-lines';
import { translate } from '@/locales/translate';

const PREVIEW_SIZE = 5;

export function CompCartPopover() {
  const { lines } = useCartLines();

  const preview =
    lines.length === 0 ? (
      <Empty
        className="w-72 py-6"
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        description={translate('header', 'cart_empty')}
      />
    ) : (
      <div className="w-88">
        <p className="pb-2 text-(--app-text-muted)">{translate('header', 'cart_recent')}</p>
        <ul>
          {lines.slice(0, PREVIEW_SIZE).map(({ product, variant }) => (
            <li key={variant.id}>
              <Link
                to={`/products/${product.id}`}
                className="flex items-center gap-3 py-2 text-(--app-text-strong) hover:bg-(--app-bg-subtle)"
              >
                <CompImage src={variant.image_url} alt="" className="size-10 border border-(--app-border)" />
                <span className="min-w-0 flex-1 truncate">{product.name}</span>
                <span className="text-(--app-primary)">{formatPrice(variant.price)}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="pt-2 text-right">
          <Link to="/cart">
            <CompButton type="primary" tabIndex={-1}>
              {translate('header', 'view_cart')}
            </CompButton>
          </Link>
        </div>
      </div>
    );

  return (
    <Popover content={preview} placement="bottomRight">
      <Link
        to="/cart"
        aria-label={translate('header', 'cart')}
        className="px-2 text-(--app-on-primary) hover:text-(--app-on-primary)"
      >
        <Badge
          count={lines.length}
          size="small"
          color="var(--app-on-primary)"
          classNames={{ indicator: 'text-(--app-primary)!' }}
        >
          <ShoppingCart className="size-7 text-(--app-on-primary)" />
        </Badge>
      </Link>
    </Popover>
  );
}
