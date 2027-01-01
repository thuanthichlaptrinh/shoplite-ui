import { describe, expect, it } from 'vitest';
import { togglePermissions } from '@/lib/permission-choice';
import type { TypePermissionGroup } from '@/types/type-role';

const GROUPS: TypePermissionGroup[] = [
  {
    group: 'shop',
    permissions: [
      { code: 'shop.view', requires: [] },
      { code: 'shop.moderate', requires: ['shop.view'] },
    ],
  },
  { group: 'audit', permissions: [{ code: 'audit.view', requires: [] }] },
];

describe('togglePermissions', () => {
  it('adds what the ticked permission needs', () => {
    expect(togglePermissions(['audit.view'], ['shop.moderate'], true, GROUPS)).toEqual([
      'shop.view',
      'shop.moderate',
      'audit.view',
    ]);
  });

  it('takes away what cannot work without the unticked one', () => {
    expect(togglePermissions(['shop.view', 'shop.moderate', 'audit.view'], ['shop.view'], false, GROUPS)).toEqual([
      'audit.view',
    ]);
  });
});
