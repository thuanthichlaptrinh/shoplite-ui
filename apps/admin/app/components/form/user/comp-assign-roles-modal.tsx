import { App, Modal } from 'antd';
import { useState } from 'react';
import { CompRoleSelect } from '@/components/form/user/comp-role-select';
import { getErrorMessage } from '@/lib/errors';
import { useUserMutations } from '@/lib/hooks/user/use-user';
import { translate } from '@/locales/translate';
import { isStaffRole, type TypeUser } from '@/types/type-user';

/** Mount it only while open. */
export function CompAssignRolesModal({ user, onClose }: { user: TypeUser; onClose: () => void }) {
  const { message } = App.useApp();
  const [roleIds, setRoleIds] = useState(() => user.roles.filter(isStaffRole).map(({ id }) => id));
  const { setRoles } = useUserMutations();

  const handleSave = async () => {
    try {
      await setRoles.mutateAsync({ user, roleIds });
      message.success(translate('user', 'roles_saved'));
      onClose();
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  return (
    <Modal
      open
      title={`${translate('user', 'change_roles')}: ${user.full_name}`}
      okText={translate('common', 'save')}
      cancelText={translate('common', 'cancel')}
      confirmLoading={setRoles.isPending}
      onOk={handleSave}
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
    </Modal>
  );
}
