import { slugify, SLUG_PATTERN } from '@repo/shared';
import { useRevalidateOnLocale, CompModal } from '@repo/ui';
import { Form, Input, Select } from 'antd';
import { useState } from 'react';
import { CATEGORY_NAME_MAX_LENGTH, CATEGORY_SLUG_MAX_LENGTH } from '@/components/form/category/constants';
import { MAX_PER_PAGE } from '@/config/query-setting';
import { useCategoryList } from '@/lib/hooks/category/use-category-list';
import { useMutationCategory } from '@/lib/hooks/category/use-mutation-category';
import { translate, translateError } from '@/locales/translate';
import type { TypeCategory, TypeCategorySaveRequest } from '@/types/type-category';

type Props = {
  /** null creates a new category. */
  editing: TypeCategory | null;
  onClose: () => void;
};

/** Mount it only while open: the form takes its initial values from `editing` once. */
export function CompCategoryFormModal({ editing, onClose }: Props) {
  const [form] = Form.useForm<TypeCategorySaveRequest>();
  const [parentKeyword, setParentKeyword] = useState('');
  const { mutationCreate, mutationUpdate } = useMutationCategory(form);
  useRevalidateOnLocale(form);
  const parents = useCategoryList({ page: 1, per_page: MAX_PER_PAGE, keyword: parentKeyword || undefined });

  const parentOptions = (parents.data?.data ?? [])
    .filter((category) => category.id !== editing?.id)
    .map((category) => ({ value: category.id, label: category.name }));

  const handleNameChange = (name: string) => {
    // A published slug is part of URLs, so renaming must not change it.
    if (!editing && !form.isFieldTouched('slug')) {
      form.setFieldValue('slug', slugify(name));
    }
  };

  const handleFinish = (values: TypeCategorySaveRequest) => {
    const payload = { ...values, parent_id: values.parent_id ?? null };
    if (editing) {
      mutationUpdate.mutate(
        { id: editing.id, payload: { ...payload, lock_version: editing.lock_version } },
        { onSuccess: onClose },
      );
    } else {
      mutationCreate.mutate({ payload }, { onSuccess: onClose });
    }
  };

  return (
    <CompModal
      title={translate('category', editing ? 'update' : 'create')}
      okText={translate('common', 'save')}
      confirmLoading={mutationCreate.isPending || mutationUpdate.isPending}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={editing ?? { name: '', slug: '', parent_id: null }}
        onFinish={handleFinish}
      >
        <Form.Item
          name="name"
          label={translate('category', 'name')}
          rules={[{ required: true, whitespace: true, message: translateError('validation.required') }]}
        >
          <Input maxLength={CATEGORY_NAME_MAX_LENGTH} onChange={(event) => handleNameChange(event.target.value)} />
        </Form.Item>
        <Form.Item
          name="slug"
          label={translate('category', 'slug')}
          rules={[
            { required: true, message: translateError('validation.required') },
            { pattern: SLUG_PATTERN, message: translateError('validation.format') },
          ]}
        >
          <Input maxLength={CATEGORY_SLUG_MAX_LENGTH} />
        </Form.Item>
        <Form.Item name="parent_id" label={translate('category', 'parent')}>
          <Select
            allowClear
            showSearch={{ filterOption: false, onSearch: setParentKeyword }}
            loading={parents.isFetching}
            options={parentOptions}
            placeholder={translate('category', 'no_parent')}
          />
        </Form.Item>
      </Form>
    </CompModal>
  );
}
