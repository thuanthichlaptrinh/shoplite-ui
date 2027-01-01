export const PRODUCT_FIELDS = ['name', 'slug', 'category_id', 'price', 'stock', 'description'] as const;
export const PRODUCT_SLUG_MAX_LENGTH = 220;

/** How a node of the category tree maps to antd's. */
export const CATEGORY_FIELD_NAMES = { label: 'name', value: 'id', children: 'children' };
