import { useLocale } from '@repo/shared';
import { CompCard, CompPageHeader } from '@repo/ui';
import { App, Button, Table } from 'antd';
import { Plus } from 'lucide-react';
import { useNavigate } from 'react-router';
import { CompLoadError } from '@/components/common/comp-load-error';
import { columnRoles } from '@/components/tables/columns/column-role';
import { useCan } from '@/lib/auth/use-session';
import { getErrorMessage } from '@/lib/errors';
import { useRoleList, useRoleMutations } from '@/lib/hooks/role/use-role';
import { translate } from '@/locales/translate';
import type { TypeRole } from '@/types/type-role';

export default function RoleListPage() {
  useLocale();
  const { message, modal } = App.useApp();
  const navigate = useNavigate();
  const can = useCan();
  const roles = useRoleList();
  const { remove } = useRoleMutations();

  const handleDelete = (role: TypeRole) => {
    modal.confirm({
      title: translate('role', 'delete_confirm', { name: role.name }),
      okText: translate('common', 'delete'),
      okButtonProps: { danger: true },
      cancelText: translate('common', 'cancel'),
      onOk: async () => {
        try {
          await remove.mutateAsync(role);
          message.success(translate('role', 'deleted'));
        } catch (error) {
          message.error(getErrorMessage(error));
        }
      },
    });
  };

  return (
    <>
      <CompPageHeader
        title={translate('role', 'title')}
        actions={
          can('role.manage') ? (
            <Button type="primary" icon={<Plus className="size-4" />} onClick={() => navigate('/roles/new')}>
              {translate('role', 'create')}
            </Button>
          ) : null
        }
      />
      <CompCard>
        {roles.isError ? (
          <CompLoadError onRetry={roles.refetch} />
        ) : (
          <Table
            rowKey="id"
            loading={roles.isPending}
            columns={columnRoles({
              canManage: can('role.manage'),
              canViewUsers: can('user.view'),
              onOpen: (role) => navigate(`/roles/${role.id}`),
              onDelete: handleDelete,
            })}
            dataSource={roles.data?.data}
            scroll={{ x: 860 }}
            pagination={false}
          />
        )}
      </CompCard>
    </>
  );
}
