import { App } from 'antd';
import { getErrorMessage } from '@/lib/errors';
import { useUserMutations } from '@/lib/hooks/user/use-user';
import { translate } from '@/locales/translate';
import type { TypeUser } from '@/types/type-user';

/** What the list and the detail page have in common. Resolves with whether it was done. */
export function useUserActions() {
  const { message, modal } = App.useApp();
  const { unlock, remove, revokeSessions, resetPassword } = useUserMutations();

  const run = async (work: () => Promise<unknown>, success: string): Promise<boolean> => {
    try {
      await work();
      message.success(success);
      return true;
    } catch (error) {
      message.error(getErrorMessage(error));
      return false;
    }
  };

  const confirm = (title: string, okText: string, onOk: () => Promise<unknown>, content?: string) => {
    modal.confirm({
      title,
      content,
      okText,
      okButtonProps: { danger: true },
      cancelText: translate('common', 'cancel'),
      onOk: async () => {
        await onOk();
      },
    });
  };

  return {
    // Gives something back, so it is not confirmed.
    unlock: (user: TypeUser) =>
      run(() => unlock.mutateAsync(user), translate('user', 'unlocked', { name: user.full_name })),

    confirmDelete: (user: TypeUser, onDeleted?: () => void) =>
      confirm(
        translate('user', 'delete_confirm', { name: user.full_name }),
        translate('common', 'delete'),
        async () => {
          if (await run(() => remove.mutateAsync(user), translate('user', 'deleted'))) {
            onDeleted?.();
          }
        },
        translate('user', 'delete_hint'),
      ),

    confirmRevoke: (user: TypeUser) =>
      confirm(translate('user', 'revoke_confirm', { name: user.full_name }), translate('user', 'revoke'), () =>
        run(() => revokeSessions.mutateAsync(user), translate('user', 'revoked')),
      ),

    confirmReset: (user: TypeUser, onPassword: (password: string) => void) =>
      confirm(
        translate('user', 'reset_confirm', { name: user.full_name }),
        translate('user', 'reset'),
        async () => {
          try {
            onPassword((await resetPassword.mutateAsync(user)).data.temporary_password);
          } catch (error) {
            message.error(getErrorMessage(error));
          }
        },
        translate('user', 'reset_hint'),
      ),
  };
}
