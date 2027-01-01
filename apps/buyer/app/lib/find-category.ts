import type { TypeCategory } from '@/types/type-product';

/** The first of `slugs` that exists, at any level. */
export function findCategory(categories: readonly TypeCategory[], slugs: readonly string[]): TypeCategory | undefined {
  const all = categories.flatMap(function flatten(category): TypeCategory[] {
    return [category, ...category.children.flatMap(flatten)];
  });
  return slugs.map((slug) => all.find((category) => category.slug === slug)).find((category) => category);
}
