import { ApiError } from '@repo/api';
import { MOCK_CATEGORIES } from '@repo/mocks';
import { respondData, slugify } from '@repo/shared';
import type { TypeCategoryApi } from '@/api/api-category';
import type { TypeCategory, TypeCategoryNode, TypeCategoryPayload } from '@/types/type-category';

import { hasProducts } from './marketplace';

// Follows the same rules as shoplite-api (CAT-02 to CAT-05). Reloading the page puts everything back.

const now = () => new Date().toISOString();
const CHILDREN = [
  { name: 'Áo thun', parent_id: 1 },
  { name: 'Đầm váy', parent_id: 1 },
  { name: 'Tai nghe', parent_id: 4 },
];

let categories: TypeCategory[] = [
  ...MOCK_CATEGORIES.map(({ name }) => ({ name: name.vi, parent_id: null })),
  ...CHILDREN,
].map((category, index) => ({
  ...category,
  id: index + 1,
  slug: slugify(category.name),
  lock_version: 0,
  created_at: now(),
  updated_at: now(),
}));
let nextId = categories.length + 1;

const fail = (field: string, rule: string, kind: 'validation' | 'business') =>
  new ApiError(422, kind === 'validation' ? 'VALIDATION_FAILED' : 'BUSINESS_RULE_CONFLICT', [
    { field, rule, message_key: `${kind}.${rule}`, params: {} },
  ]);

function find(id: number, lockVersion: number): TypeCategory {
  const category = categories.find((item) => item.id === id);
  if (!category) {
    throw new ApiError(404, 'NOT_FOUND');
  }
  if (category.lock_version !== lockVersion) {
    throw new ApiError(409, 'DB_OPTIMISTIC_LOCK_FAILED', [
      { field: 'lock_version', rule: 'optimistic_lock', message_key: 'optimistic_lock', params: {} },
    ]);
  }
  return category;
}

function assertValid({ slug, parent_id }: TypeCategoryPayload, id?: number): void {
  for (let parent = parent_id; parent !== null;) {
    if (parent === id) {
      throw fail('parent_id', 'category_cycle', 'business');
    }
    parent = categories.find((item) => item.id === parent)?.parent_id ?? null;
  }
  if (categories.some((item) => item.slug === slug && item.id !== id)) {
    throw fail('slug', 'unique', 'validation');
  }
}

const branchesOf = (parentId: number | null): TypeCategoryNode[] =>
  categories
    .filter((category) => category.parent_id === parentId)
    .sort((a, b) => a.name.localeCompare(b.name, 'vi'))
    .map(({ id, name }) => ({ id, name, children: branchesOf(id) }));

export const findCategoryName = (id: number): string | undefined =>
  categories.find((category) => category.id === id)?.name;

/** The category and everything below it. */
export const findBranchIds = (id: number): number[] => [
  id,
  ...categories.filter((category) => category.parent_id === id).flatMap((category) => findBranchIds(category.id)),
];

export const mockCategoryApi: TypeCategoryApi = {
  async list({ page, per_page, keyword }) {
    const needle = keyword?.toLowerCase() ?? '';
    const found = categories
      .filter((category) => category.name.toLowerCase().includes(needle))
      .sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    return {
      data: found.slice((page - 1) * per_page, page * per_page),
      meta: { total: found.length, page, per_page, total_pages: Math.ceil(found.length / per_page) },
    };
  },

  async tree() {
    return respondData(branchesOf(null));
  },

  async create(payload) {
    assertValid(payload);
    const category = { ...payload, id: nextId++, lock_version: 0, created_at: now(), updated_at: now() };
    categories = [...categories, category];
    return respondData(category);
  },

  async update(id, { lock_version, ...payload }) {
    const category = find(id, lock_version);
    assertValid(payload, id);
    const next = { ...category, ...payload, lock_version: lock_version + 1, updated_at: now() };
    categories = categories.map((item) => (item.id === id ? next : item));
    return respondData(next);
  },

  async remove(id, lockVersion) {
    find(id, lockVersion);
    if (categories.some((item) => item.parent_id === id)) {
      throw fail('id', 'category_has_children', 'business');
    }
    if (hasProducts(id)) {
      throw fail('id', 'category_has_products', 'business');
    }
    categories = categories.filter((item) => item.id !== id);
  },
};

export function countCategories(): { root: number; child: number } {
  const root = categories.filter((category) => category.parent_id === null).length;
  return { root, child: categories.length - root };
}
