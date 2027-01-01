import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiCreateCategory, apiDeleteCategory, apiUpdateCategory } from '@/api/api-category';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeCategory, TypeCategoryPayload } from '@/types/type-category';

export function useMutationCategory() {
  const queryClient = useQueryClient();
  // Also after an error: a 404 or 409 means the list on screen is out of date.
  const onSettled = () =>
    Promise.all(
      [QUERY_KEY.getCategoryList, QUERY_KEY.getDashboard].map((key) =>
        queryClient.invalidateQueries({ queryKey: [key] }),
      ),
    );

  const mutationSave = useMutation({
    // `editing` is the record the form was opened with. Its lock_version must be sent, not a refetched one,
    // otherwise someone else's change would be overwritten silently.
    mutationFn: ({ editing, payload }: { editing: TypeCategory | null; payload: TypeCategoryPayload }) =>
      editing
        ? apiUpdateCategory(editing.id, { ...payload, lock_version: editing.lock_version })
        : apiCreateCategory(payload),
    onSettled,
  });

  const mutationDelete = useMutation({
    mutationFn: (category: TypeCategory) => apiDeleteCategory(category.id, category.lock_version),
    onSettled,
  });

  return { mutationSave, mutationDelete };
}
