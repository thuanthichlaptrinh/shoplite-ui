import { cn } from '@repo/shared';
import { CompButton } from '@repo/ui';
import { LayoutList, SlidersHorizontal, Star } from 'lucide-react';
import { Form, InputNumber } from 'antd';
import { FEATURES } from '@/config/features';
import { useCategories } from '@/lib/hooks/product/use-categories';
import { translate } from '@/locales/translate';
import type { TypeProductListParams } from '@/types/type-product';

const RATINGS = [4, 3, 2] as const;
const STARS = [1, 2, 3, 4, 5] as const;

type PriceValues = { min?: number | null; max?: number | null };

type CompProductFilterProps = {
  params: TypeProductListParams;
  onChange: (changes: Partial<Omit<TypeProductListParams, 'per_page'>>) => void;
};

const optionClass = (active: boolean) =>
  `cursor-pointer text-left hover:text-(--app-primary) ${active ? 'font-medium text-(--app-primary)' : ''}`;

export function CompProductFilter({ params, onChange }: CompProductFilterProps) {
  const categories = useCategories();

  const handlePrice = ({ min, max }: PriceValues) => {
    // People often type the range backwards: swap it instead of finding nothing.
    const swap = min != null && max != null && min > max;
    onChange({ min_price: (swap ? max : min) ?? undefined, max_price: (swap ? min : max) ?? undefined });
  };

  return (
    <div className="flex flex-col gap-5 text-sm text-(--app-text-strong)">
      <section>
        <h2 className="mb-3 flex items-center border-b border-(--app-border) pb-3 font-bold">
          <LayoutList className="size-4 mr-2" />
          {translate('search', 'all_categories')}
        </h2>
        <ul className="flex flex-col gap-2.5 pl-2">
          <li>
            <button
              type="button"
              aria-pressed={params.category_id === undefined}
              className={optionClass(params.category_id === undefined)}
              onClick={() => onChange({ category_id: undefined })}
            >
              {translate('common', 'see_all')}
            </button>
          </li>
          {categories.data?.data.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                aria-pressed={category.id === params.category_id}
                className={optionClass(category.id === params.category_id)}
                onClick={() => onChange({ category_id: category.id })}
              >
                {category.name}
              </button>
            </li>
          ))}
        </ul>
      </section>
      {FEATURES.priceFilter || FEATURES.ratingFilter ? (
        <h2 className="flex items-center font-bold uppercase">
          <SlidersHorizontal className="size-4 mr-2" />
          {translate('search', 'filters')}
        </h2>
      ) : null}
      {FEATURES.priceFilter ? (
        <section>
          <h3 className="mb-3">{translate('search', 'price_range')}</h3>
          <Form<PriceValues>
            key={`${params.min_price}-${params.max_price}`}
            initialValues={{ min: params.min_price, max: params.max_price }}
            onFinish={handlePrice}
          >
            <div className="mb-3 flex items-center gap-2">
              <Form.Item name="min" noStyle>
                <InputNumber
                  className="w-full!"
                  min={0}
                  precision={0}
                  controls={false}
                  placeholder={translate('search', 'from')}
                />
              </Form.Item>
              <span aria-hidden>–</span>
              <Form.Item name="max" noStyle>
                <InputNumber
                  className="w-full!"
                  min={0}
                  precision={0}
                  controls={false}
                  placeholder={translate('search', 'to')}
                />
              </Form.Item>
            </div>
            <CompButton block type="primary" htmlType="submit">
              {translate('search', 'apply')}
            </CompButton>
          </Form>
        </section>
      ) : null}
      {FEATURES.ratingFilter ? (
        <section className="border-t border-(--app-border) pt-4">
          <h3 className="mb-3">{translate('search', 'rating')}</h3>
          <ul className="flex flex-col gap-2">
            {RATINGS.map((rating) => (
              <li key={rating}>
                <button
                  type="button"
                  aria-pressed={rating === params.min_rating}
                  aria-label={`${rating} ${translate('search', 'and_up')}`}
                  className={optionClass(rating === params.min_rating)}
                  onClick={() => onChange({ min_rating: rating === params.min_rating ? undefined : rating })}
                >
                  <span className="flex items-center gap-0.5">
                    {STARS.map((star) => (
                      <Star
                        key={star}
                        className={cn('size-4 text-(--app-accent)', star <= rating ? 'fill-current' : null)}
                      />
                    ))}
                    <span className="pl-1">{translate('search', 'and_up')}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <CompButton
        block
        onClick={() =>
          onChange({ category_id: undefined, min_price: undefined, max_price: undefined, min_rating: undefined })
        }
      >
        {translate('search', 'clear')}
      </CompButton>
    </div>
  );
}
