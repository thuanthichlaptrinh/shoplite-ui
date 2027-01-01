import { expect, it } from 'vitest';
import { findCategory } from '@/lib/find-category';
import type { TypeCategory } from '@/types/type-product';

const node = (id: number, slug: string, children: TypeCategory[] = []): TypeCategory => ({
  id,
  slug,
  name: slug,
  image_url: null,
  children,
});

it('takes the first slug that exists, at any level', () => {
  const tree = [node(1, 'dien-tu', [node(2, 'laptop')]), node(3, 'nha-cua')];
  expect(findCategory(tree, ['may-tinh', 'laptop', 'dien-tu'])?.id).toBe(2);
  expect(findCategory(tree, ['nha-sach'])).toBeUndefined();
});
