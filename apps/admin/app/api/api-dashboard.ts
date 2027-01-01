import { respondData, type TypeDataResponse } from '@repo/shared';
import { buildDashboard } from '@/mocks/marketplace';
import type { TypeDashboard } from '@/types/type-dashboard';

// Not in shoplite-api yet, so VITE_USE_API has no effect here. Connecting it means replacing the body of each function.

/** GET /admin/dashboard?days= */
export async function apiGetDashboard(days: number): Promise<TypeDataResponse<TypeDashboard>> {
  return respondData(buildDashboard(days));
}
