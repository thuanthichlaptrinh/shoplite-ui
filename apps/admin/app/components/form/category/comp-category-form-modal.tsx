import { slugify } from '@repo/shared';
import { useRevalidateOnLocale } from '@repo/ui';
import { App, Form, Input, Modal, Select } from 'antd';
import { useState } from 'react';
import { MAX_PER_PAGE } from '@/config/query-setting';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { useCategoryList } from '@/lib/hooks/category/use-category-list';
import { useMutationCategory } from '@/lib/hooks/category/use-mutation-category';
import { translate, translateError } from '@/locales/translate';
import type { TypeCategory, TypeCategoryPayload } from '@/types/type-category';

const FIELDS = ['name', 'slug', 'parent_id'] as const;
const NAME_MAX_LENGTH = 100;
const SLUG_MAX_LENGTH = 120;

type Props = {
  /** null creates a new category. */
  editing: TypeCategory | null;
  onClose: () => void;
};

/** Mount it only while open: the form takes its initial values from `editing` once. */
export function CompCategoryFormModal({ editing, onClose }: Props) {
  const { message } = App.useApp();
  const [form] = Form.useForm<TypeCategoryPayload>();
  const [parentKeyword, setParentKeyword] = useState('');
  const { mutationSave } = useMutationCategory();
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

  const handleFinish = (values: TypeCategoryPayload) => {
    mutationSave.mutate(
      { editing, payload: { ...values, parent_id: values.parent_id ?? null } },
      {
        onSuccess: () => {
          message.success(translate('category', editing ? 'updated_success' : 'created_success'));
          onClose();
        },
        onError: (error) => {
          if (!applyFormError(form, error, FIELDS)) {
            message.error(getErrorMessage(error));
          }
        },
      },
    );
  };

  return (
    <Modal
      open
      title={translate('category', editing ? 'update' : 'create')}
      okText={translate('common', 'save')}
      cancelText={translate('common', 'cancel')}
      confirmLoading={mutationSave.isPending}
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
          <Input maxLength={NAME_MAX_LENGTH} onChange={(event) => handleNameChange(event.target.value)} />
        </Form.Item>
        <Form.Item
          name="slug"
          label={translate('category', 'slug')}
          rules={[
            { required: true, message: translateError('validation.required') },
            { pattern: /^[a-z0-9]+(-[a-z0-9]+)*$/, message: translateError('validation.format') },
          ]}
        >
          <Input maxLength={SLUG_MAX_LENGTH} />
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
    </Modal>
  );
}
