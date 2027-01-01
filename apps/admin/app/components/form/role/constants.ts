export const ROLE_FIELDS = ['name', 'code', 'description', 'permissions'] as const;
export const ROLE_NAME_MAX_LENGTH = 100;
export const ROLE_CODE_MAX_LENGTH = 50;
export const ROLE_DESCRIPTION_MAX_LENGTH = 300;

/** CHAM_SOC_KHACH_HANG */
export const ROLE_CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,49}$/;
