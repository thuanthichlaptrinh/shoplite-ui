import type { TypeDataResponse } from '@repo/shared';

export type TypeShop = {
  id: number;
  name: string;
  description: string;
  location: string;
  status: 'ACTIVE' | 'SUSPENDED';
  lock_version: number;
  created_at: string;
};

export type TypeShopSaveRequest = Pick<TypeShop, 'name' | 'description' | 'location'>;

/** `lock_version` is the one the form was opened with. */
export type TypeShopUpdateRequest = TypeShopSaveRequest & { lock_version: number };

export type TypeShopResponse = TypeDataResponse<TypeShop | null>;
export type TypeShopSaveResponse = TypeDataResponse<TypeShop>;
