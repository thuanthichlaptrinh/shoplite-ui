import { PlusOutlined } from '@ant-design/icons';
import { CompPageHeader } from '@repo/ui';
import { Alert, App, Button, Input, Table } from 'antd';
import { useState } from 'react';
import { CompCategoryFormModal } from '@/components/form/category/comp-category-form-modal';
import { columnCategories } from '@/components/tables/columns/column-category';
import { PER_PAGE } from '@/config/query-setting';
import { getErrorMessage } from '@/lib/get-error-message';
import { useCategoryList } from '@/lib/hooks/category/use-category-list';
import { useMutationCategory } from '@/lib/hooks/category/use-mutation-category';
import { translate } from '@/locales/translate';
import type { TypeCategory, TypeCategoryListParams } from '@/types/type-category';

const KEYWORD_MAX_LENGTH = 100;

export default function CategoryListPage() {
  const { message, modal } = App.useApp();
  const [params, setParams] = useState<TypeCategoryListParams>({ page: 1, per_page: PER_PAGE });
  const [formTarget, setFormTarget] = useState<TypeCategory | 'new' | null>(null);
  const categories = useCategoryList(params);
  const { mutationDelete } = useMutationCategory();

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
    <div className="flex flex-col gap-5">
      <CompPageHeader
        title={translate('category', 'title')}
        actions={
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setFormTarget('new')}>
            {translate('category', 'create')}
          </Button>
        }
      />
      <Input.Search
        allowClear
        className="max-w-80"
        maxLength={KEYWORD_MAX_LENGTH}
        placeholder={translate('category', 'search')}
        onSearch={(keyword) => setParams({ ...params, page: 1, keyword: keyword.trim() || undefined })}
      />
      {categories.isError ? (
        <Alert
          type="error"
          showIcon
          title={translate('common', 'load_failed')}
          description={getErrorMessage(categories.error)}
          action={<Button onClick={() => categories.refetch()}>{translate('common', 'retry')}</Button>}
        />
      ) : (
        <Table
          rowKey="id"
          loading={categories.isFetching}
          columns={columnCategories({ onEdit: setFormTarget, onDelete: handleDelete })}
          dataSource={categories.data?.data}
          scroll={{ x: 720 }}
          pagination={{
            current: params.page,
            pageSize: params.per_page,
            total: categories.data?.meta.total,
            showTotal: (count) => translate('common', 'total', { count }),
            onChange: (page, perPage) => setParams({ ...params, page, per_page: perPage }),
          }}
        />
      )}
      {formTarget ? (
        <CompCategoryFormModal editing={formTarget === 'new' ? null : formTarget} onClose={() => setFormTarget(null)} />
      ) : null}
    </div>
  );
}
