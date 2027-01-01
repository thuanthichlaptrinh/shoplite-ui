import { CompModal } from '@repo/ui';
import { REASON_MAX_LENGTH } from '@repo/shared';
import { Form, Input, Radio } from 'antd';
import { translate, translateError } from '@/locales/translate';
import type { TypeOrder } from '@/types/type-order';

const OTHER = 'other';
const getReasons = () => [
  ...(['reason_stock', 'reason_address', 'reason_buyer'] as const).map((key) => ({
    value: translate('order', key),
    label: translate('order', key),
  })),
  { value: OTHER, label: translate('order', 'reason_other') },
];

type CancelValues = { choice: string; other?: string };

type CompCancelOrderModalProps = {
  order: TypeOrder;
  loading: boolean;
  onSubmit: (reason: string) => void;
  onClose: () => void;
};

/** Mount it only while open. */
export function CompCancelOrderModal({ order, loading, onSubmit, onClose }: CompCancelOrderModalProps) {
  const [form] = Form.useForm<CancelValues>();
  const choice = Form.useWatch('choice', form);
  const required = { required: true, whitespace: true, message: translateError('validation.required') };

  return (
    <CompModal
      title={translate('order', 'cancel_title', { code: order.code })}
      okText={translate('order', 'cancel')}
      danger
      cancelText={translate('common', 'close')}
      confirmLoading={loading}
      onOk={form.submit}
      onCancel={onClose}
    >
      <p className="pb-4 text-(--app-text-muted)">{translate('order', 'cancel_hint')}</p>
      <Form
        form={form}
        layout="vertical"
        onFinish={(values) => onSubmit(values.choice === OTHER ? values.other!.trim() : values.choice)}
      >
        <Form.Item name="choice" label={translate('order', 'reason')} rules={[required]}>
          <Radio.Group className="flex flex-col gap-2" options={getReasons()} />
        </Form.Item>
        {choice === OTHER ? (
          <Form.Item name="other" rules={[required]}>
            <Input.TextArea
              showCount
              rows={3}
              maxLength={REASON_MAX_LENGTH}
              aria-label={translate('order', 'reason_other')}
              placeholder={translate('order', 'reason_other_placeholder')}
            />
          </Form.Item>
        ) : null}
      </Form>
    </CompModal>
  );
}
