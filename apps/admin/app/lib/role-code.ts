import { slugify } from '@repo/shared';
import { ROLE_CODE_MAX_LENGTH } from '@/components/form/role/constants';

/** "Chăm sóc khách hàng" -> "CHAM_SOC_KHACH_HANG". A code starts with a letter. */
export const toRoleCode = (name: string): string =>
  slugify(name)
    .replaceAll('-', '_')
    .toUpperCase()
    .replace(/^[^A-Z]+/, '')
    .slice(0, ROLE_CODE_MAX_LENGTH);
