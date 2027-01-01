import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGetDashboard } from '@/api/api-dashboard';
import { QUERY_KEY } from '@/config/query-setting';

export const useDashboard = (days: number) =>
  useQuery({
    queryKey: [QUERY_KEY.getDashboard, days],
    queryFn: () => apiGetDashboard(days),
    placeholderData: keepPreviousData,
  });
