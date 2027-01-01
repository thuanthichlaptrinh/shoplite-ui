import { respondData } from '@repo/shared';
import { buildDashboard } from '@/mocks/marketplace';
import type { TypeDashboardResponse } from '@/types/type-dashboard';

// Sample data: shoplite-api does not have this yet. Connecting it means replacing the body with a call to httpApi.

/** GET /admin/dashboard?days= */
export async function apiGetDashboard(days: number): Promise<TypeDashboardResponse> {
  return respondData(buildDashboard(days));
}
