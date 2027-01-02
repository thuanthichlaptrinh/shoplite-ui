import { CompButton } from '@repo/ui';
import { formatNumber, cn } from '@repo/shared';
import { Form, Input, InputNumber, Switch, Tooltip, type FormInstance, type InputNumberProps } from 'antd';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  MAX_PRICE,
  MAX_STOCK,
  VARIANT_NAME_MAX_LENGTH,
  SKU_MAX_LENGTH,
  MAX_VARIANTS,
} from '@/components/product/constants';
import { EMPTY_VARIANT, isRepeated, type TypeProductValues } from '@/lib/product-form';
import { translate, translateError } from '@/locales/translate';

const GRID = 'md:grid md:grid-cols-[1.3fr_1.2fr_1.1fr_0.8fr_4rem_2.5rem] md:items-start md:gap-3';

const NUMBER_PROPS: InputNumberProps<number> = {
  className: 'w-full!',
  min: 0,
  precision: 0,
  controls: false,
  formatter: (value) => (value === undefined || String(value) === '' ? '' : formatNumber(Number(value))),
  // Keeps the digits only: "1.000" and "1,000" are both a thousand, as prices have no decimals. An empty text must
  // stay empty instead of turning into 0, which the number type does not allow for.
  parser: (text) => (text ?? '').replace(/\D/g, '') as unknown as number,
};

/** Called while rendering, so the texts follow the language. */
const getRules = () => ({
  required: { required: true, message: translateError('validation.required') },
  priceRule: { type: 'number' as const, min: 1, message: translateError('validation.min_price') },
});

type CompVariantFieldsProps = {
  form: FormInstance<TypeProductValues>;
  /** Variants that have orders: they can be switched off but not removed. */
  soldIds: ReadonlySet<number>;
};

export function CompVariantFields({ form, soldIds }: CompVariantFieldsProps) {
  const hasOptions = Form.useWatch('has_options', form);
  return hasOptions ? <VariantTable form={form} soldIds={soldIds} /> : <SingleVariant />;
}

function SingleVariant() {
  const { required, priceRule } = getRules();
  return (
    <div className="grid gap-x-4 sm:grid-cols-3">
      <Form.Item name={['variants', 0, 'price']} label={translate('product', 'price')} rules={[required, priceRule]}>
        <InputNumber {...NUMBER_PROPS} prefix="₫" max={MAX_PRICE} />
      </Form.Item>
      <Form.Item name={['variants', 0, 'stock']} label={translate('product', 'stock')} rules={[required]}>
        <InputNumber {...NUMBER_PROPS} max={MAX_STOCK} />
      </Form.Item>
      <Form.Item name={['variants', 0, 'sku']} label={translate('product', 'sku')}>
        <Input maxLength={SKU_MAX_LENGTH} />
      </Form.Item>
    </div>
  );
}

function VariantTable({ form, soldIds }: CompVariantFieldsProps) {
  const { required, priceRule } = getRules();
  const [bulk, setBulk] = useState<{ price: number | null; stock: number | null }>({ price: null, stock: null });

  const applyToAll = () => {
    const rows = form.getFieldValue('variants') as TypeProductValues['variants'];
    rows.forEach((_, index) => {
      if (bulk.price !== null) {
        form.setFieldValue(['variants', index, 'price'], bulk.price);
      }
      if (bulk.stock !== null) {
        form.setFieldValue(['variants', index, 'stock'], bulk.stock);
      }
    });
  };

  const uniqueRule = (index: number, field: 'name' | 'sku') => ({
    validator: () =>
      isRepeated(form.getFieldValue('variants'), index, field)
        ? Promise.reject(new Error(translateError('validation.unique')))
        : Promise.resolve(),
  });

  return (
    <>
      <Form.Item
        name="option_name"
        label={translate('product', 'option_name')}
        className="max-w-sm"
        rules={[{ ...required, whitespace: true }]}
      >
        <Input maxLength={VARIANT_NAME_MAX_LENGTH} placeholder={translate('product', 'option_placeholder')} />
      </Form.Item>
      <div className="mb-4 flex flex-wrap items-end gap-3 rounded-md bg-(--app-bg-subtle) p-4">
        <p className="w-full text-sm text-(--app-text-muted)">{translate('product', 'apply_hint')}</p>
        <div className="w-40">
          <InputNumber
            {...NUMBER_PROPS}
            prefix="₫"
            max={MAX_PRICE}
            value={bulk.price}
            placeholder={translate('product', 'price')}
            aria-label={`${translate('product', 'apply_all')}: ${translate('product', 'price')}`}
            onChange={(price) => setBulk({ ...bulk, price })}
          />
        </div>
        <div className="w-28">
          <InputNumber
            {...NUMBER_PROPS}
            max={MAX_STOCK}
            value={bulk.stock}
            placeholder={translate('product', 'stock')}
            aria-label={`${translate('product', 'apply_all')}: ${translate('product', 'stock')}`}
            onChange={(stock) => setBulk({ ...bulk, stock })}
          />
        </div>
        <CompButton disabled={bulk.price === null && bulk.stock === null} onClick={applyToAll}>
          {translate('product', 'apply_all')}
        </CompButton>
      </div>
      <div className={cn('hidden pb-2 text-sm text-(--app-text-muted)', GRID)}>
        <span>{translate('product', 'variant_name')}</span>
        <span>{translate('product', 'sku')}</span>
        <span>{translate('product', 'price')}</span>
        <span>{translate('product', 'stock')}</span>
        <span>{translate('product', 'active')}</span>
      </div>
      <Form.List name="variants">
        {(rows, { add, remove }) => (
          <>
            {rows.map((row, index) => {
              const isSold = soldIds.has(form.getFieldValue(['variants', row.name, 'id']));
              const label = (key: 'variant_name' | 'sku' | 'price' | 'stock' | 'active') =>
                `${translate('product', key)} ${index + 1}`;
              return (
                <div
                  key={row.key}
                  className={cn('mb-3 rounded-md border border-(--app-border) p-3 md:mb-0 md:border-none md:p-0', GRID)}
                >
                  <Form.Item
                    name={[row.name, 'name']}
                    rules={[{ ...required, whitespace: true }, uniqueRule(row.name, 'name')]}
                  >
                    <Input
                      maxLength={VARIANT_NAME_MAX_LENGTH}
                      aria-label={label('variant_name')}
                      placeholder={translate('product', 'variant_placeholder')}
                    />
                  </Form.Item>
                  <Form.Item name={[row.name, 'sku']} rules={[uniqueRule(row.name, 'sku')]}>
                    <Input
                      maxLength={SKU_MAX_LENGTH}
                      aria-label={label('sku')}
                      placeholder={translate('product', 'sku')}
                    />
                  </Form.Item>
                  <Form.Item name={[row.name, 'price']} rules={[required, priceRule]}>
                    <InputNumber
                      {...NUMBER_PROPS}
                      prefix="₫"
                      max={MAX_PRICE}
                      aria-label={label('price')}
                      placeholder={translate('product', 'price')}
                    />
                  </Form.Item>
                  <Form.Item name={[row.name, 'stock']} rules={[required]}>
                    <InputNumber
                      {...NUMBER_PROPS}
                      max={MAX_STOCK}
                      aria-label={label('stock')}
                      placeholder={translate('product', 'stock')}
                    />
                  </Form.Item>
                  <Form.Item name={[row.name, 'is_active']} valuePropName="checked">
                    <Switch size="small" aria-label={label('active')} />
                  </Form.Item>
                  <Tooltip title={isSold ? translate('product', 'variant_sold') : null}>
                    <CompButton
                      type="text"
                      aria-label={translate('product', 'remove_variant', { number: index + 1 })}
                      icon={<Trash2 className="size-4" />}
                      disabled={isSold || rows.length === 1}
                      onClick={() => remove(row.name)}
                    />
                  </Tooltip>
                </div>
              );
            })}
            <CompButton
              block
              type="dashed"
              icon={<Plus className="size-4" />}
              disabled={rows.length >= MAX_VARIANTS}
              onClick={() => add(EMPTY_VARIANT)}
            >
              {translate('product', 'add_variant', { count: rows.length, max: MAX_VARIANTS })}
            </CompButton>
          </>
        )}
      </Form.List>
    </>
  );
}
