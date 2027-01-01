import { useRevalidateOnLocale } from '@repo/ui';
import { App, Button, Form, Input, Select } from 'antd';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { useSaveShop } from '@/lib/hooks/use-shop';
import { translate, translateError } from '@/locales/translate';
import type { TypeShop, TypeShopPayload } from '@/types/type-shop';

const FIELDS = ['name', 'description', 'location'] as const;
const NAME_MAX_LENGTH = 100;
const DESCRIPTION_MAX_LENGTH = 500;
const LOCATIONS = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Huế'].map((value) => ({
  value,
  label: value,
}));

type CompShopFormProps = {
  /** null opens a new shop. */
  shop: TypeShop | null;
  onSaved?: () => void;
  onValuesChange?: (values: TypeShopPayload) => void;
};

export function CompShopForm({ shop, onSaved, onValuesChange }: CompShopFormProps) {
  const { message } = App.useApp();
  const [form] = Form.useForm<TypeShopPayload>();
  const save = useSaveShop(shop);
  useRevalidateOnLocale(form);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  const handleFinish = (values: TypeShopPayload) =>
    save.mutate(
      { ...values, name: values.name.trim(), description: values.description?.trim() ?? '' },
      {
        onSuccess: () => {
          message.success(translate('shop', shop ? 'saved' : 'opened'));
          onSaved?.();
        },
        onError: (error) => {
          if (!applyFormError(form, error, FIELDS)) {
            message.error(getErrorMessage(error));
          }
        },
      },
    );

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
        <Input showCount maxLength={NAME_MAX_LENGTH} />
      </Form.Item>
      <Form.Item name="location" label={translate('shop', 'location')} rules={[required]}>
        <Select showSearch options={LOCATIONS} />
      </Form.Item>
      <Form.Item name="description" label={translate('shop', 'description')}>
        <Input.TextArea
          showCount
          rows={5}
          maxLength={DESCRIPTION_MAX_LENGTH}
          placeholder={translate('shop', 'description_hint')}
        />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={save.isPending}>
        {shop ? translate('common', 'save') : translate('shop', 'open_submit')}
      </Button>
    </Form>
  );
}
