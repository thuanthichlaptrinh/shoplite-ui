import { httpApi } from '@/api/http-api';
import { API_ENDPOINT } from '@/config/api-endpoint';
import type {
  TypeShopResponse,
  TypeShopSaveRequest,
  TypeShopSaveResponse,
  TypeShopUpdateRequest,
} from '@/types/type-shop';

/** SE-02-API-01: the shop of the signed-in person. `null` when they have not opened one. */
export function apiGetShop(signal?: AbortSignal): Promise<TypeShopResponse> {
  return httpApi.get<TypeShopResponse>(API_ENDPOINT.shop, { signal });
}

/** SE-02-API-02: open a shop. The role SELLER comes with the next access token. */
export function apiOpenShop(body: TypeShopSaveRequest): Promise<TypeShopSaveResponse> {
  return httpApi.post<TypeShopSaveResponse>(API_ENDPOINT.shop, body);
}

/** SE-02-API-03: update the shop. 409 when it was changed somewhere else first. */
export function apiUpdateShop(body: TypeShopUpdateRequest): Promise<TypeShopSaveResponse> {
  return httpApi.put<TypeShopSaveResponse>(API_ENDPOINT.shop, body);
}
