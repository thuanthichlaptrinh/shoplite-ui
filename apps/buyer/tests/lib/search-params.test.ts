import { expect, it } from 'vitest';
import { parseProductSearch, updateProductSearch } from '@/lib/search-params';

it('ignores values it does not understand', () => {
  const params = parseProductSearch(new URLSearchParams('page=abc&sort=hack&min_price=-5&category_id=3'));
  expect(params).toMatchObject({ page: 1, sort: 'popular', category_id: 3 });
  expect(params.min_price).toBeUndefined();
});

it('goes back to page 1 when a filter changes, but keeps the other filters', () => {
  const search = new URLSearchParams('keyword=giày&page=3');
  expect(updateProductSearch(search, { sort: 'price' }).toString()).toBe(
    new URLSearchParams({ keyword: 'giày', sort: 'price' }).toString(),
  );
  expect(updateProductSearch(search, { page: 4 }).get('page')).toBe('4');
});
