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

it('leaves out what the API cannot do yet', () => {
  const search = new URLSearchParams('sort=best_selling&min_price=1&max_price=9&min_rating=4&category_id=0&keyword=a');
  const m1 = { salesSort: false, priceFilter: false, ratingFilter: false };
  const sent = Object.entries(parseProductSearch(search, m1)).filter(([, value]) => value !== undefined);
  expect(Object.fromEntries(sent)).toEqual({ page: 1, per_page: 20, sort: 'newest', keyword: 'a' });
  expect(parseProductSearch(new URLSearchParams('sort=-price'), m1).sort).toBe('-price');
});
