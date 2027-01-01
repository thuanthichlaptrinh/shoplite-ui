// Limits of fields that are entered on more than one screen. They repeat what shoplite-api checks.

export const KEYWORD_MAX_LENGTH = 100;

export const EMAIL_MAX_LENGTH = 254;
export const FULL_NAME_MAX_LENGTH = 100;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

export const PRODUCT_NAME_MAX_LENGTH = 200;
export const PRODUCT_DESCRIPTION_MAX_LENGTH = 5000;

/** Why an account is locked, or an order cancelled. */
export const REASON_MAX_LENGTH = 200;

/** Largest whole number the API can store. */
export const MAX_INT4 = 2_147_483_647;
