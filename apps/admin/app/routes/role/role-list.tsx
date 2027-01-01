import { useLocale } from '@repo/shared';
import { CompCard, CompPageHeader, CompLoadError, CompButton, CompTable, useConfirm } from '@repo/ui';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { columnRoles } from '@/components/tables/columns/column-role';
import { useCan } from '@/lib/auth/use-session';
import { useMutationRole } from '@/lib/hooks/role/use-mutation-role';
import { useRoleList } from '@/lib/hooks/role/use-role-list';
import { translate } from '@/locales/translate';
import type { TypeRole } from '@/types/type-role';

export default function RoleListPage() {
  useLocale();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const can = useCan();
  const roles = useRoleList();
  const { mutationDelete } = useMutationRole();

  const handleDelete = (role: TypeRole) => {
    confirm({
      title: translate('role', 'delete_confirm', { name: role.name }),
      okText: translate('common', 'delete'),
      danger: true,
      onOk: () => mutationDelete.mutateAsync(role),
    });
  };

  return (
    <>
      <CompPageHeader
        title={translate('role', 'title')}
        actions={
          can('role.manage') ? (
            <CompButton type="primary" icon={<Plus className="size-4" />} onClick={() => navigate('/roles/new')}>
              {translate('role', 'create')}
            </CompButton>
          ) : null
        }
      />
      <CompCard>
        {roles.isError ? (
          <CompLoadError onRetry={roles.refetch} />
        ) : (
          <CompTable
            loading={roles.isPending}
            columns={columnRoles({
              canManage: can('role.manage'),
              canViewUsers: can('user.view'),
              onOpen: (role) => navigate(`/roles/${role.id}`),
              onDelete: handleDelete,
            })}
            dataSource={roles.data?.data}
            minWidth={860}
          />
        )}
      </CompCard>
    </>
  );
}
