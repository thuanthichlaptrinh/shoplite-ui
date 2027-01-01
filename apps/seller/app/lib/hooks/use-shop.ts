import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiGetShop, apiOpenShop, apiUpdateShop } from '@/api/api-shop';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeShop, TypeShopPayload } from '@/types/type-shop';

export function useShop() {
  return useQuery({ queryKey: [QUERY_KEY.getShop], queryFn: apiGetShop });
}

/** `editing` is the shop the form was opened with: its lock_version is the one to send. */
export function useSaveShop(editing: TypeShop | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: TypeShopPayload) =>
      editing ? apiUpdateShop({ ...payload, lock_version: editing.lock_version }) : apiOpenShop(payload),
    onSettled: () => queryClient.invalidateQueries({ queryKey: [QUERY_KEY.getShop] }),
  });
}
