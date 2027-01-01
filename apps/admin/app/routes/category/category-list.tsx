import { useLocale } from '@repo/shared';
import { CompCard, CompPageHeader } from '@repo/ui';
import { App, Button, Input, Table } from 'antd';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { CompLoadError } from '@/components/common/comp-load-error';
import { CompCategoryFormModal } from '@/components/form/category/comp-category-form-modal';
import { columnCategories } from '@/components/tables/columns/column-category';
import { PER_PAGE } from '@/config/query-setting';
import { useCan } from '@/lib/auth/use-session';
import { getErrorMessage } from '@/lib/errors';
import { useCategoryList } from '@/lib/hooks/category/use-category-list';
import { useMutationCategory } from '@/lib/hooks/category/use-mutation-category';
import { translate } from '@/locales/translate';
import type { TypeCategory, TypeCategoryListParams } from '@/types/type-category';

const KEYWORD_MAX_LENGTH = 100;

export default function CategoryListPage() {
  useLocale();
  const { message, modal } = App.useApp();
  const [params, setParams] = useState<TypeCategoryListParams>({ page: 1, per_page: PER_PAGE });
  const [formTarget, setFormTarget] = useState<TypeCategory | 'new' | null>(null);
  const categories = useCategoryList(params);
  const { mutationDelete } = useMutationCategory();
  const canManage = useCan()('category.manage');

  const handleDelete = (category: TypeCategory) => {
    modal.confirm({
      title: translate('category', 'delete_confirm', { name: category.name }),
      okText: translate('common', 'delete'),
      okButtonProps: { danger: true },
      cancelText: translate('common', 'cancel'),
      onOk: async () => {
        try {
          await mutationDelete.mutateAsync(category);
          message.success(translate('category', 'deleted_success'));
        } catch (error) {
          message.error(getErrorMessage(error));
        }
      },
    });
  };

  return (
    <>
      <CompPageHeader
        title={translate('category', 'title')}
        actions={
          canManage ? (
            <Button type="primary" icon={<Plus className="size-4" />} onClick={() => setFormTarget('new')}>
              {translate('category', 'create')}
            </Button>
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
          <Table
            rowKey="id"
            loading={categories.isPending || categories.isPlaceholderData}
            columns={columnCategories({ canManage, onEdit: setFormTarget, onDelete: handleDelete })}
            dataSource={categories.data?.data}
            scroll={{ x: 760 }}
            pagination={{
              current: params.page,
              pageSize: params.per_page,
              total: categories.data?.meta.total,
              hideOnSinglePage: true,
              showTotal: (count) => translate('common', 'total', { count }),
              onChange: (page, perPage) => setParams({ ...params, page, per_page: perPage }),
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
