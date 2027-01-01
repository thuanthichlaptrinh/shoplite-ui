import { useConfirm } from '@repo/ui';
import { useMutationUser } from '@/lib/hooks/user/use-mutation-user';
import { translate } from '@/locales/translate';
import type { TypeUser } from '@/types/type-user';

/** What the list and the detail page have in common. */
export function useUserActions() {
  const confirm = useConfirm();
  const { mutationUnlock, mutationDelete, mutationRevokeSessions, mutationResetPassword } = useMutationUser();

  return {
    // Gives something back, so it is not confirmed.
    unlock: (user: TypeUser) => mutationUnlock.mutate(user),

    confirmDelete: (user: TypeUser, onDeleted?: () => void) =>
      confirm({
        danger: true,
        title: translate('user', 'delete_confirm', { name: user.full_name }),
        content: translate('user', 'delete_hint'),
        okText: translate('common', 'delete'),
        onOk: async () => {
          await mutationDelete.mutateAsync(user);
          onDeleted?.();
        },
      }),

    confirmRevoke: (user: TypeUser) =>
      confirm({
        danger: true,
        title: translate('user', 'revoke_confirm', { name: user.full_name }),
        okText: translate('user', 'revoke'),
        onOk: () => mutationRevokeSessions.mutateAsync(user),
      }),

    confirmReset: (user: TypeUser, onPassword: (password: string) => void) =>
      confirm({
        danger: true,
        title: translate('user', 'reset_confirm', { name: user.full_name }),
        content: translate('user', 'reset_hint'),
        okText: translate('user', 'reset'),
        onOk: async () => onPassword((await mutationResetPassword.mutateAsync(user)).data.temporary_password),
      }),
  };
}
