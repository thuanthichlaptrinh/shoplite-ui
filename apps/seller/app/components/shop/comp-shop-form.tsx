import { ApiError } from '@repo/api';
import { useRevalidateOnLocale, CompButton } from '@repo/ui';
import { Form, Input, Select } from 'antd';
import { SHOP_NAME_MAX_LENGTH, SHOP_DESCRIPTION_MAX_LENGTH, SHOP_LOCATION_OPTIONS } from '@/components/shop/constants';
import { useMutationShop } from '@/lib/hooks/shop/use-mutation-shop';
import { translate, translateError } from '@/locales/translate';
import type { TypeShop, TypeShopSaveRequest } from '@/types/type-shop';

type CompShopFormProps = {
  /** The shop as it was when the form was opened. null opens a new one. */
  shop: TypeShop | null;
  /** Saved, or there is no point in going on with this form. */
  onDone?: () => void;
  onValuesChange?: (values: TypeShopSaveRequest) => void;
};

/** The shop was changed, or opened, somewhere else. */
const isOutdated = (error: Error): boolean =>
  error instanceof ApiError &&
  error.details.some(({ rule }) => rule === 'optimistic_lock' || rule === 'shop_already_opened');

export function CompShopForm({ shop, onDone, onValuesChange }: CompShopFormProps) {
  const [form] = Form.useForm<TypeShopSaveRequest>();
  const { mutationCreate, mutationUpdate } = useMutationShop(form);
  useRevalidateOnLocale(form);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  const handleFinish = (values: TypeShopSaveRequest) => {
    const payload = { ...values, name: values.name.trim(), description: values.description?.trim() ?? '' };
    const options = {
      onSuccess: onDone,
      onError: (error: Error) => {
        if (isOutdated(error)) {
          onDone?.();
        }
      },
    };
    if (shop) {
      mutationUpdate.mutate({ payload: { ...payload, lock_version: shop.lock_version } }, options);
    } else {
      mutationCreate.mutate({ payload }, options);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={shop ?? { name: '', description: '' }}
      onFinish={handleFinish}
      onValuesChange={(_, values) => onValuesChange?.(values)}
    >
      <Form.Item
        name="name"
        label={translate('shop', 'name')}
        extra={translate('shop', 'name_hint')}
        rules={[required]}
      >
        <Input showCount maxLength={SHOP_NAME_MAX_LENGTH} />
      </Form.Item>
      <Form.Item name="location" label={translate('shop', 'location')} rules={[required]}>
        <Select showSearch options={SHOP_LOCATION_OPTIONS} />
      </Form.Item>
      <Form.Item name="description" label={translate('shop', 'description')}>
        <Input.TextArea
          showCount
          rows={5}
          maxLength={SHOP_DESCRIPTION_MAX_LENGTH}
          placeholder={translate('shop', 'description_hint')}
        />
      </Form.Item>
      <CompButton type="primary" htmlType="submit" loading={mutationCreate.isPending || mutationUpdate.isPending}>
        {shop ? translate('common', 'save') : translate('shop', 'open_submit')}
      </CompButton>
    </Form>
  );
}
