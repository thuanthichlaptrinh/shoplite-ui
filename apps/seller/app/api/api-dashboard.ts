import { respondData } from '@repo/shared';
import { buildDashboard } from '@/mocks/dashboard';
import type { TypeDashboardResponse } from '@/types/type-dashboard';

/** GET /seller/dashboard?days= */
export async function apiGetDashboard(days: number): Promise<TypeDashboardResponse> {
  return respondData(buildDashboard(days));
}
