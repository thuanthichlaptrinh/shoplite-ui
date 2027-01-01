import { expect, it } from 'vitest';
import { ROLE_CODE_PATTERN, toRoleCode } from '@/lib/role-code';

it('makes a code that the API accepts', () => {
  expect(toRoleCode('Chăm sóc khách hàng')).toBe('CHAM_SOC_KHACH_HANG');
  expect(toRoleCode('2. Kế toán')).toBe('KE_TOAN');
  expect(toRoleCode('a b '.repeat(40))).toMatch(ROLE_CODE_PATTERN);
});
