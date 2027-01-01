import { cn } from '@repo/shared';
import { CompCard, CompImage } from '@repo/ui';
import { Form, type FormInstance } from 'antd';
import { Circle, CircleCheck } from 'lucide-react';
import { priceRange } from '@/lib/price-range';
import type { TypeProductValues } from '@/lib/product-form';
import { translate } from '@/locales/translate';

/** Follows the form while it is filled in. Watches it here, so typing does not render the whole form. */
export function CompProductPreview({ form }: { form: FormInstance<TypeProductValues> }) {
  const values = Form.useWatch((all: TypeProductValues) => all, form);
  const variants = (values?.has_options ? values.variants : values?.variants?.slice(0, 1)) ?? [];
  const price = priceRange(variants.map((variant) => variant?.price));

  const checks = [
    { label: translate('product', 'check_image'), done: Boolean(values?.images?.length) },
    { label: translate('product', 'check_name'), done: Boolean(values?.name?.trim()) },
    { label: translate('product', 'check_category'), done: Boolean(values?.category_id) },
    {
      label: translate('product', 'check_price'),
      done: variants.length > 0 && variants.every((variant) => Number(variant?.price) > 0),
    },
  ];

  return (
    <div className="flex flex-col gap-4 xl:sticky xl:top-22">
      <CompCard title={translate('product', 'preview')}>
        <div className="mx-auto max-w-52 border border-(--app-border) shadow-sm">
          <CompImage src={values?.images?.[0]} alt="" className="aspect-square w-full object-cover" />
          <div className="p-2">
            <p className="line-clamp-2 min-h-10 text-sm leading-5 break-words">
              {values?.name?.trim() || translate('product', 'preview_name')}
            </p>
            <p className="pt-2 font-medium text-(--app-primary)">{price || '₫0'}</p>
          </div>
        </div>
      </CompCard>
      <CompCard title={translate('product', 'checklist')}>
        <ul className="flex flex-col gap-2.5 text-sm">
          {checks.map(({ label, done }) => (
            <li key={label} className={cn('flex items-center gap-2', done ? '' : 'text-(--app-text-muted)')}>
              {done ? <CircleCheck className="size-4.5 text-(--app-success)" /> : <Circle className="size-4.5" />}
              {label}
            </li>
          ))}
        </ul>
      </CompCard>
    </div>
  );
}
