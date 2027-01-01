import { respondData, type TypeDataResponse } from '@repo/shared';
import { buildDashboard } from '@/mocks/dashboard';
import type { TypeDashboard } from '@/types/type-dashboard';

/** GET /seller/dashboard?days= */
export async function apiGetDashboard(days: number): Promise<TypeDataResponse<TypeDashboard>> {
  return respondData(buildDashboard(days));
}
