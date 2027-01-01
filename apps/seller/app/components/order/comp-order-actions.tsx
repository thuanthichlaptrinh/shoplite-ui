import { CompIconAction } from '@repo/ui';
import { App, Button } from 'antd';
import { Check, CircleX, Eye, Truck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CompCancelOrderModal } from '@/components/order/comp-cancel-order-modal';
import { getErrorMessage } from '@/lib/errors';
import { useChangeOrder } from '@/lib/hooks/use-order';
import { translate } from '@/locales/translate';
import type { TypeOrder, TypeOrderAction } from '@/types/type-order';

type CompOrderActionsProps = {
  order: TypeOrder;
  /** `row` shows icons only, for tables. */
  variant: 'page' | 'row';
};

/** Only offers what the API says is possible now. */
export function CompOrderActions({ order, variant }: CompOrderActionsProps) {
  const { message, modal } = App.useApp();
  const navigate = useNavigate();
  const change = useChangeOrder();
  const [cancelling, setCancelling] = useState(false);
  const can = (action: TypeOrderAction) => order.available_actions.includes(action);

  const run = async (action: TypeOrderAction, reason?: string) => {
    try {
      await change.mutateAsync({ id: order.id, action, reason });
      message.success(translate('order', `done_${action}`, { code: order.code }));
    } catch (error) {
      message.error(getErrorMessage(error));
    }
    setCancelling(false);
  };

  const confirmShip = () =>
    modal.confirm({
      title: translate('order', 'ship_title', { code: order.code }),
      content: translate('order', 'ship_text'),
      okText: translate('order', 'ship'),
      cancelText: translate('common', 'close'),
      onOk: () => run('ship'),
    });

  const next = can('confirm')
    ? { icon: Check, label: translate('order', 'confirm'), onClick: () => run('confirm') }
    : can('ship')
      ? { icon: Truck, label: translate('order', 'ship'), onClick: confirmShip }
      : null;

  const cancelModal = cancelling ? (
    <CompCancelOrderModal
      order={order}
      loading={change.isPending}
      onSubmit={(reason) => run('cancel', reason)}
      onClose={() => setCancelling(false)}
    />
  ) : null;

  if (variant === 'page') {
    return (
      <>
        {next ? (
          <Button type="primary" loading={change.isPending && !cancelling} onClick={next.onClick}>
            {next.label}
          </Button>
        ) : null}
        {can('cancel') ? (
          <Button danger onClick={() => setCancelling(true)}>
            {translate('order', 'cancel')}
          </Button>
        ) : null}
        {cancelModal}
      </>
    );
  }

  return (
    <div className="flex">
      <CompIconAction
        icon={Eye}
        label={translate('order', 'detail')}
        target={order.code}
        onClick={() => navigate(`/orders/${order.id}`)}
      />
      {next ? <CompIconAction {...next} target={order.code} loading={change.isPending && !cancelling} /> : null}
      {can('cancel') ? (
        <CompIconAction
          danger
          icon={CircleX}
          label={translate('order', 'cancel')}
          target={order.code}
          onClick={() => setCancelling(true)}
        />
      ) : null}
      {cancelModal}
    </div>
  );
}
