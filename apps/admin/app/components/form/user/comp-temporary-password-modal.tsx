import { CompButton, CompModal } from '@repo/ui';
import { App } from 'antd';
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
    <CompModal
      closable={false}
      mask={{ closable: false }}
      keyboard={false}
      title={translate('user', 'password_title', { name })}
      footer={
        <CompButton type="primary" onClick={onClose}>
          {translate('user', 'password_done')}
        </CompButton>
      }
    >
      <div className="flex items-center justify-between gap-3 rounded-lg bg-(--app-bg-subtle) px-4 py-3">
        <code className="text-lg break-all select-all">{password}</code>
        <CompButton icon={<Copy className="size-4" />} onClick={handleCopy}>
          {translate('common', 'copy')}
        </CompButton>
      </div>
      <p className="pt-3 text-(--app-text-muted)">{translate('user', 'password_hint')}</p>
    </CompModal>
  );
}
