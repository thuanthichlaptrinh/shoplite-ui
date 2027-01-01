import { CompModal } from '@repo/ui';
import { useState } from 'react';
import { CompRoleSelect } from '@/components/form/user/comp-role-select';
import { useMutationUser } from '@/lib/hooks/user/use-mutation-user';
import { translate } from '@/locales/translate';
import { isStaffRole, type TypeUser } from '@/types/type-user';

/** Mount it only while open. */
export function CompAssignRolesModal({ user, onClose }: { user: TypeUser; onClose: () => void }) {
  const [roleIds, setRoleIds] = useState(() => user.roles.filter(isStaffRole).map(({ id }) => id));
  const { mutationSetRoles } = useMutationUser();

  return (
    <CompModal
      title={`${translate('user', 'change_roles')}: ${user.full_name}`}
      okText={translate('common', 'save')}
      confirmLoading={mutationSetRoles.isPending}
      onOk={() => mutationSetRoles.mutate({ user, roleIds }, { onSuccess: onClose })}
      onCancel={onClose}
    >
      <CompRoleSelect
        className="w-full"
        aria-label={translate('user', 'roles')}
        placeholder={translate('user', 'roles_empty')}
        value={roleIds}
        onChange={setRoleIds}
      />
      <p className="pt-2 text-(--app-text-muted)">{translate('user', 'roles_hint')}</p>
    </CompModal>
  );
}
