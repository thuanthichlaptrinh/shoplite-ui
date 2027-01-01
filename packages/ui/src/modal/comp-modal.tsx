import { Modal, type ModalProps } from 'antd';
import { translateUi } from '../locales/texts';

type CompModalProps = ModalProps & {
  /** The main button takes something away from somebody. */
  danger?: boolean;
};

/** Open unless told otherwise: a form modal is mounted only while it is shown, so it starts fresh every time. */
export function CompModal({ danger, okButtonProps, ...props }: CompModalProps) {
  return (
    <Modal
      open
      cancelText={translateUi('common', 'cancel')}
      okButtonProps={danger ? { danger, ...okButtonProps } : okButtonProps}
      {...props}
    />
  );
}
