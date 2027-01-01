import {
  formatNumber,
  slugify,
  PRODUCT_NAME_MAX_LENGTH,
  PRODUCT_DESCRIPTION_MAX_LENGTH,
  MAX_INT4,
  SLUG_PATTERN,
} from '@repo/shared';
import { useRevalidateOnLocale, CompModal } from '@repo/ui';
import { Form, Input, InputNumber, type InputNumberProps } from 'antd';
import { PRODUCT_SLUG_MAX_LENGTH } from '@/components/form/product/constants';
import { CompCategorySelect } from '@/components/form/product/comp-category-select';
import { useMutationProduct } from '@/lib/hooks/product/use-mutation-product';
import { translate, translateError } from '@/locales/translate';
import type { TypeProductDetail, TypeProductSaveRequest } from '@/types/type-product';

const NUMBER_PROPS: InputNumberProps<number> = {
  max: MAX_INT4,
  precision: 0,
  controls: false,
  className: 'w-full!',
  formatter: (value) => (value === undefined || String(value) === '' ? '' : formatNumber(Number(value))),
  // Keeps the digits only: "1.000" and "1,000" are both a thousand. An empty text must stay empty instead of turning
  // into 0, which the number type does not allow for.
  parser: (text) => (text ?? '').replace(/\D/g, '') as unknown as number,
};

type Props = {
  /** null creates a new product. */
  editing: TypeProductDetail | null;
  onClose: () => void;
};

/** Mount it only while open: the form takes its initial values from `editing` once. */
export function CompProductFormModal({ editing, onClose }: Props) {
  const [form] = Form.useForm<TypeProductSaveRequest>();
  const { mutationCreate, mutationUpdate } = useMutationProduct(form);
  useRevalidateOnLocale(form);
  const required = { required: true, message: translateError('validation.required') };

  const handleNameChange = (name: string) => {
    // A published slug is part of URLs, so renaming must not change it.
    if (!editing && !form.isFieldTouched('slug')) {
      form.setFieldValue('slug', slugify(name));
    }
  };

  const handleFinish = (values: TypeProductSaveRequest) => {
    const payload = { ...values, description: values.description?.trim() || null };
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
      width={640}
      title={translate('product', editing ? 'update' : 'create')}
      okText={translate('common', 'save')}
      confirmLoading={mutationCreate.isPending || mutationUpdate.isPending}
      onOk={form.submit}
      onCancel={onClose}
    >
      <Form form={form} layout="vertical" initialValues={editing ?? { stock: 0 }} onFinish={handleFinish}>
        <Form.Item name="name" label={translate('product', 'name')} rules={[{ ...required, whitespace: true }]}>
          <Input maxLength={PRODUCT_NAME_MAX_LENGTH} onChange={(event) => handleNameChange(event.target.value)} />
        </Form.Item>
        <Form.Item
          name="slug"
          label={translate('category', 'slug')}
          rules={[required, { pattern: SLUG_PATTERN, message: translateError('validation.format') }]}
        >
          <Input maxLength={PRODUCT_SLUG_MAX_LENGTH} />
        </Form.Item>
        <Form.Item name="category_id" label={translate('product', 'filter_category')} rules={[required]}>
          <CompCategorySelect />
        </Form.Item>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Form.Item
            name="price"
            label={translate('product', 'price')}
            rules={[required, { type: 'number', min: 1, message: translateError('validation.min_price') }]}
          >
            <InputNumber {...NUMBER_PROPS} prefix="₫" />
          </Form.Item>
          <Form.Item name="stock" label={translate('product', 'column_stock')} rules={[required]}>
            <InputNumber {...NUMBER_PROPS} />
          </Form.Item>
        </div>
        <Form.Item className="mb-0!" name="description" label={translate('product', 'description')}>
          <Input.TextArea rows={4} maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH} />
        </Form.Item>
      </Form>
    </CompModal>
  );
}
