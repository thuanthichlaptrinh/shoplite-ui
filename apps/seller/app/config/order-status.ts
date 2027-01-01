import type { StatusTone } from '@repo/ui';
import { translate } from '@/locales/translate';
import type { TypeOrderStatus } from '@/types/type-order';

export const orderStatusLabel = (status: TypeOrderStatus): string => translate('order', `status_${status}`);

export const ORDER_STATUS_TONE: Record<TypeOrderStatus, StatusTone> = {
  PENDING_PAYMENT: 'neutral',
  PENDING_CONFIRMATION: 'warning',
  PROCESSING: 'info',
  SHIPPING: 'info',
  DELIVERED: 'success',
  CANCELLED: 'danger',
};

/** Steps an order goes through once it is paid for or cash on delivery. */
export const ORDER_STEPS: readonly TypeOrderStatus[] = ['PENDING_CONFIRMATION', 'PROCESSING', 'SHIPPING', 'DELIVERED'];
