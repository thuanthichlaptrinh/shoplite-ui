import { translate } from '@/locales/translate';
import type { TypeProduct, TypeProductPayload } from '@/types/type-product';

export const MAX_VARIANTS = 50;

export type TypeVariantValues = {
  id?: number;
  name?: string;
  sku?: string;
  price?: number | null;
  stock?: number | null;
  is_active: boolean;
};

export type TypeProductValues = {
  name: string;
  category_id?: number;
  description: string;
  images: string[];
  has_options: boolean;
  option_name: string;
  variants: TypeVariantValues[];
};

export const EMPTY_VARIANT: TypeVariantValues = { stock: 0, is_active: true };

export function toFormValues(product: TypeProduct | null): TypeProductValues {
  if (!product) {
    return {
      name: '',
      description: '',
      images: [],
      has_options: false,
      option_name: '',
      variants: [EMPTY_VARIANT],
    };
  }
  const { name, category_id, description, images, option_name, variants } = product;
  return {
    name,
    category_id,
    description,
    images,
    has_options: option_name !== '',
    option_name,
    variants: variants.map(({ id, name: variantName, sku, price, stock, is_active }) => ({
      id,
      name: variantName,
      sku,
      price,
      stock,
      is_active,
    })),
  };
}

/** Call it with validated values. A product without options is sent as one default variant (PRD-12). */
export function toPayload(values: TypeProductValues): TypeProductPayload {
  const variants = values.has_options ? values.variants : values.variants.slice(0, 1);
  return {
    name: values.name.trim(),
    category_id: values.category_id!,
    description: values.description.trim(),
    images: values.images,
    option_name: values.has_options ? values.option_name.trim() : '',
    variants: variants.map((variant) => ({
      id: variant.id,
      name: values.has_options ? variant.name!.trim() : translate('product', 'default_variant'),
      sku: variant.sku?.trim() ?? '',
      price: variant.price!,
      stock: variant.stock ?? 0,
      is_active: values.has_options ? variant.is_active : true,
    })),
  };
}

/** True when another row has the same text, ignoring case and outer spaces. Empty cells never count. */
export function isRepeated(rows: TypeVariantValues[], index: number, field: 'name' | 'sku'): boolean {
  const normalize = (value: string | undefined) => value?.trim().toLowerCase() ?? '';
  const own = normalize(rows[index]?.[field]);
  return own !== '' && rows.some((row, other) => other !== index && normalize(row[field]) === own);
}
