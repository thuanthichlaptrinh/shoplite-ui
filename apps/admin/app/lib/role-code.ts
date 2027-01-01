import { slugify } from '@repo/shared';

export const ROLE_CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,49}$/;
const MAX_LENGTH = 50;

/** "Chăm sóc khách hàng" -> "CHAM_SOC_KHACH_HANG". A code starts with a letter. */
export const toRoleCode = (name: string): string =>
  slugify(name)
    .replaceAll('-', '_')
    .toUpperCase()
    .replace(/^[^A-Z]+/, '')
    .slice(0, MAX_LENGTH);
