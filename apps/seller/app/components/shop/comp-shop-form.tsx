import { useRevalidateOnLocale, CompButton } from '@repo/ui';
import { Form, Input, Select } from 'antd';
import { SHOP_NAME_MAX_LENGTH, SHOP_DESCRIPTION_MAX_LENGTH, SHOP_LOCATION_OPTIONS } from '@/components/shop/constants';
import { useMutationShop } from '@/lib/hooks/shop/use-mutation-shop';
import { translate, translateError } from '@/locales/translate';
import type { TypeShop, TypeShopSaveRequest } from '@/types/type-shop';

type CompShopFormProps = {
  /** null opens a new shop. */
  shop: TypeShop | null;
  onSaved?: () => void;
  onValuesChange?: (values: TypeShopSaveRequest) => void;
};

export function CompShopForm({ shop, onSaved, onValuesChange }: CompShopFormProps) {
  const [form] = Form.useForm<TypeShopSaveRequest>();
  const { mutationCreate, mutationUpdate } = useMutationShop(form);
  useRevalidateOnLocale(form);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  const handleFinish = (values: TypeShopSaveRequest) => {
    const payload = { ...values, name: values.name.trim(), description: values.description?.trim() ?? '' };
    if (shop) {
      mutationUpdate.mutate({ payload: { ...payload, lock_version: shop.lock_version } }, { onSuccess: onSaved });
    } else {
      mutationCreate.mutate({ payload }, { onSuccess: onSaved });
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
