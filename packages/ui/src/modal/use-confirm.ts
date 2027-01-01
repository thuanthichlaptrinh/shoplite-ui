import { App } from 'antd';
import { translateUi } from '../locales/texts';

type ConfirmOptions = {
  title: string;
  content?: string;
  okText: string;
  cancelText?: string;
  danger?: boolean;
  /** The dialog shows progress until it is done, and then closes. Report a failure yourself, or in the hook. */
  onOk: () => unknown;
};

/** Asks before something that cannot be taken back, or that stops somebody else's work. */
export function useConfirm() {
  const { modal } = App.useApp();

  return ({ danger = false, onOk, cancelText = translateUi('common', 'cancel'), ...options }: ConfirmOptions) => {
    modal.confirm({
      ...options,
      cancelText,
      okButtonProps: { danger },
      onOk: async () => {
        try {
          await onOk();
        } catch {
          // Already reported. Rejecting would keep the dialog open.
        }
      },
    });
  };
}
