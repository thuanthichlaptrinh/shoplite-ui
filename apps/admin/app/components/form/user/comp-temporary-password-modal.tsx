import { App, Button, Modal } from 'antd';
import { Copy } from 'lucide-react';
import { translate, translateError } from '@/locales/translate';

type Props = { name: string; password: string; onClose: () => void };

/** The password cannot be read again, so closing takes a deliberate click on the only button. */
export function CompTemporaryPasswordModal({ name, password, onClose }: Props) {
  const { message } = App.useApp();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      message.success(translate('common', 'copied'));
    } catch {
      message.error(translateError('unknown'));
    }
  };

  return (
    <Modal
      open
      closable={false}
      mask={{ closable: false }}
      keyboard={false}
      title={translate('user', 'password_title', { name })}
      footer={
        <Button type="primary" onClick={onClose}>
          {translate('user', 'password_done')}
        </Button>
      }
    >
      <div className="flex items-center justify-between gap-3 rounded-lg bg-(--app-bg-subtle) px-4 py-3">
        <code className="text-lg break-all select-all">{password}</code>
        <Button icon={<Copy className="size-4" />} onClick={handleCopy}>
          {translate('common', 'copy')}
        </Button>
      </div>
      <p className="pt-3 text-(--app-text-muted)">{translate('user', 'password_hint')}</p>
    </Modal>
  );
}
