import { formatNumber } from '@repo/shared';
import { CompIconAction, CompStatus } from '@repo/ui';
import type { TableColumnsType } from 'antd';
import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { translate } from '@/locales/translate';
import type { TypeRole } from '@/types/type-role';

type Options = {
  canManage: boolean;
  canViewUsers: boolean;
  onOpen: (role: TypeRole) => void;
  onDelete: (role: TypeRole) => void;
};

export function columnRoles({ canManage, canViewUsers, onOpen, onDelete }: Options): TableColumnsType<TypeRole> {
  return [
    {
      title: translate('role', 'column_role'),
      key: 'role',
      width: 260,
      render: (_, role) => (
        <>
          <p className="flex items-center gap-2 font-medium">
            {role.name}
            {role.is_system ? <CompStatus tone="neutral" label={translate('role', 'system')} /> : null}
          </p>
          <p className="pt-0.5 text-xs text-(--app-text-muted)">{role.code}</p>
        </>
      ),
    },
    { title: translate('role', 'column_description'), dataIndex: 'description' },
    {
      title: translate('role', 'column_permissions'),
      key: 'permissions',
      width: 120,
      align: 'right',
      render: (_, role) => formatNumber(role.permissions.length),
    },
    {
      title: translate('role', 'column_users'),
      dataIndex: 'user_count',
      width: 130,
      align: 'right',
      render: (count: number, role) =>
        canViewUsers && count > 0 ? (
          <Link to={`/users?role_id=${role.id}`}>{formatNumber(count)}</Link>
        ) : (
          formatNumber(count)
        ),
    },
    {
      title: translate('category', 'actions'),
      key: 'actions',
      width: 110,
      render: (_, role) => {
        const isEditable = canManage && !role.is_system;
        return (
          <div className="flex">
            <CompIconAction
              icon={isEditable ? Pencil : Eye}
              label={translate('role', isEditable ? 'update' : 'view')}
              target={role.name}
              onClick={() => onOpen(role)}
            />
            {isEditable ? (
              <CompIconAction
                danger
                icon={Trash2}
                label={translate('common', 'delete')}
                target={role.name}
                onClick={() => onDelete(role)}
              />
            ) : null}
          </div>
        );
      },
    },
  ];
}
