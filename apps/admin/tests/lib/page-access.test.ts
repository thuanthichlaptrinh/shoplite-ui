import { describe, expect, it } from 'vitest';
import { findFirstPage, findPage } from '@/config/page-access';

describe('page access', () => {
  it('finds the page that an address belongs to', () => {
    expect(findPage('/')?.permission).toBe('dashboard.view');
    expect(findPage('/users/12')?.permission).toBe('user.view');
    expect(findPage('/roles/new')?.permission).toBe('role.view');
    expect(findPage('/usersx')).toBeUndefined();
  });

  it('sends people to the first page they may see', () => {
    expect(findFirstPage(['user.view', 'shop.view'])).toBe('/shops');
    expect(findFirstPage(['payment.view'])).toBeUndefined();
  });
});
