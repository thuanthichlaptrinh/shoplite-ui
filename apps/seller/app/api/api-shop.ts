import { respondData } from '@repo/shared';
import { db } from '@/mocks/db';
import { notFound, staleVersion } from '@/mocks/fail';
import type {
  TypeShopResponse,
  TypeShopSaveRequest,
  TypeShopSaveResponse,
  TypeShopUpdateRequest,
} from '@/types/type-shop';

// The seller API does not exist yet. Every function in app/api has the shape of the real call and reads app/mocks,
// so connecting it means replacing the bodies and deleting app/mocks.

/** GET /seller/shop. `null` when the user has not opened one. */
export async function apiGetShop(): Promise<TypeShopResponse> {
  return respondData(db.shop);
}

/** POST /seller/shop */
export async function apiOpenShop(payload: TypeShopSaveRequest): Promise<TypeShopSaveResponse> {
  db.shop = { ...payload, id: db.nextId++, status: 'ACTIVE', lock_version: 0, created_at: new Date().toISOString() };
  return respondData(db.shop);
}

/** PUT /seller/shop */
export async function apiUpdateShop(payload: TypeShopUpdateRequest): Promise<TypeShopSaveResponse> {
  if (!db.shop) {
    throw notFound();
  }
  if (db.shop.lock_version !== payload.lock_version) {
    throw staleVersion();
  }
  db.shop = { ...db.shop, ...payload, lock_version: payload.lock_version + 1 };
  return respondData(db.shop);
}
