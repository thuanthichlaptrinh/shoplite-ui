import { CompIconAction, CompButton, useConfirm } from '@repo/ui';
import { Check, CircleX, Eye, Truck } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CompCancelOrderModal } from '@/components/order/comp-cancel-order-modal';
import { useMutationOrder } from '@/lib/hooks/order/use-mutation-order';
import { translate } from '@/locales/translate';
import type { TypeOrder, TypeOrderAction } from '@/types/type-order';

type CompOrderActionsProps = {
  order: TypeOrder;
  /** `row` shows icons only, for tables. */
  variant: 'page' | 'row';
};

/** Only offers what the API says is possible now. */
export function CompOrderActions({ order, variant }: CompOrderActionsProps) {
  const confirm = useConfirm();
  const navigate = useNavigate();
  const { mutationChange } = useMutationOrder();
  const [cancelling, setCancelling] = useState(false);
  const can = (action: TypeOrderAction) => order.available_actions.includes(action);

  const run = (action: TypeOrderAction, reason?: string) =>
    mutationChange.mutateAsync({ order, action, reason }).finally(() => setCancelling(false));
  // The hook reports a failure.
  const start = (action: TypeOrderAction, reason?: string) => void run(action, reason).catch(() => undefined);

  const confirmShip = () =>
    confirm({
      title: translate('order', 'ship_title', { code: order.code }),
      content: translate('order', 'ship_text'),
      okText: translate('order', 'ship'),
      cancelText: translate('common', 'close'),
      onOk: () => run('ship'),
    });

  const next = can('confirm')
    ? { icon: Check, label: translate('order', 'confirm'), onClick: () => start('confirm') }
    : can('ship')
      ? { icon: Truck, label: translate('order', 'ship'), onClick: confirmShip }
      : null;

  const cancelModal = cancelling ? (
    <CompCancelOrderModal
      order={order}
      loading={mutationChange.isPending}
      onSubmit={(reason) => start('cancel', reason)}
      onClose={() => setCancelling(false)}
    />
  ) : null;

  if (variant === 'page') {
    return (
      <>
        {next ? (
          <CompButton type="primary" loading={mutationChange.isPending && !cancelling} onClick={next.onClick}>
            {next.label}
          </CompButton>
        ) : null}
        {can('cancel') ? (
          <CompButton danger onClick={() => setCancelling(true)}>
            {translate('order', 'cancel')}
          </CompButton>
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
      {next ? <CompIconAction {...next} target={order.code} loading={mutationChange.isPending && !cancelling} /> : null}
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
