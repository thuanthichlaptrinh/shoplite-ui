import { useLocale, KEYWORD_MAX_LENGTH } from '@repo/shared';
import { CompCard, CompPageHeader, CompLoadError, CompButton, CompTable, useConfirm } from '@repo/ui';
import { Input } from 'antd';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CompCategoryFormModal } from '@/components/form/category/comp-category-form-modal';
import { columnCategories } from '@/components/tables/columns/column-category';
import { PER_PAGE } from '@/config/query-setting';
import { useCan } from '@/lib/auth/use-session';
import { useCategoryList } from '@/lib/hooks/category/use-category-list';
import { useMutationCategory } from '@/lib/hooks/category/use-mutation-category';
import { translate } from '@/locales/translate';
import type { TypeCategory, TypeCategoryListParams } from '@/types/type-category';

export default function CategoryListPage() {
  useLocale();
  const confirm = useConfirm();
  const [params, setParams] = useState<TypeCategoryListParams>({ page: 1, per_page: PER_PAGE });
  const [formTarget, setFormTarget] = useState<TypeCategory | 'new' | null>(null);
  const categories = useCategoryList(params);
  const { mutationDelete } = useMutationCategory();
  const canManage = useCan()('category.manage');

  const handleDelete = (category: TypeCategory) => {
    confirm({
      title: translate('category', 'delete_confirm', { name: category.name }),
      okText: translate('common', 'delete'),
      danger: true,
      onOk: () => mutationDelete.mutateAsync(category),
    });
  };

  return (
    <>
      <CompPageHeader
        title={translate('category', 'title')}
        actions={
          canManage ? (
            <CompButton type="primary" icon={<Plus className="size-4" />} onClick={() => setFormTarget('new')}>
              {translate('category', 'create')}
            </CompButton>
          ) : null
        }
      />
      <CompCard>
        <Input.Search
          allowClear
          className="max-w-80 pb-4"
          maxLength={KEYWORD_MAX_LENGTH}
          placeholder={translate('category', 'search')}
          onSearch={(keyword) => setParams({ ...params, page: 1, keyword: keyword.trim() || undefined })}
        />
        {categories.isError ? (
          <CompLoadError onRetry={categories.refetch} />
        ) : (
          <CompTable
            loading={categories.isPending || categories.isPlaceholderData}
            columns={columnCategories({ canManage, onEdit: setFormTarget, onDelete: handleDelete })}
            dataSource={categories.data?.data}
            minWidth={760}
            paging={{
              ...params,
              total: categories.data?.meta.total,
              onChange: (page) => setParams({ ...params, page }),
            }}
          />
        )}
      </CompCard>
      {formTarget ? (
        <CompCategoryFormModal editing={formTarget === 'new' ? null : formTarget} onClose={() => setFormTarget(null)} />
      ) : null}
    </>
  );
}
