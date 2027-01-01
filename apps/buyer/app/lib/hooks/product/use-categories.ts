import { useQuery } from '@tanstack/react-query';
import { apiGetCategories } from '@/api/api-product';
import { findCategoryImage } from '@/config/category-image';
import { QUERY_KEY } from '@/config/query-setting';
import type { TypeCategory, TypeCategoryListResponse } from '@/types/type-product';

const withImage = (category: TypeCategory): TypeCategory => ({
  ...category,
  image_url: category.image_url ?? findCategoryImage(category.slug),
  children: category.children.map(withImage),
});

const withImages = ({ data }: TypeCategoryListResponse) => ({ data: data.map(withImage) });

export const useCategories = () =>
  useQuery({
    queryKey: [QUERY_KEY.getCategories],
    queryFn: ({ signal }) => apiGetCategories(signal),
    select: withImages,
  });
