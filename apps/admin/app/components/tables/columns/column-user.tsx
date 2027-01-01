import { formatDate, formatDateTime } from '@repo/shared';
import { CompIconAction, CompStatus } from '@repo/ui';
import type { TableColumnsType } from 'antd';
import { Lock, LockOpen, Trash2 } from 'lucide-react';
import { Link } from 'react-router';
import { translate } from '@/locales/translate';
import { isStaffRole, type TypeUser } from '@/types/type-user';

const NOTE = 'pt-0.5 text-xs text-(--app-text-muted)';

type Options = {
  /** Nobody can lock or delete their own account. */
  currentUserId: number | undefined;
  canManage: boolean;
  onToggleLock: (user: TypeUser) => void;
  onDelete: (user: TypeUser) => void;
};

export function CompUserRoles({ roles }: Pick<TypeUser, 'roles'>) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {roles.map((role) => (
        <CompStatus key={role.id} tone={isStaffRole(role) ? 'info' : 'neutral'} label={role.name} />
      ))}
    </div>
  );
}

export const CompUserStatus = ({ status }: Pick<TypeUser, 'status'>) => (
  <CompStatus tone={status === 'ACTIVE' ? 'success' : 'danger'} label={translate('user', `status_${status}`)} />
);

export function columnUsers({ currentUserId, canManage, onToggleLock, onDelete }: Options): TableColumnsType<TypeUser> {
  return [
    {
      title: translate('user', 'column_user'),
      key: 'user',
      render: (_, user) => (
        <>
          <p>
            <Link to={`/users/${user.id}`} className="font-medium text-(--app-text-strong)">
              {user.full_name}
            </Link>
            {user.id === currentUserId ? (
              <span className="pl-2 text-xs text-(--app-text-muted)">({translate('user', 'you')})</span>
            ) : null}
          </p>
          <p className={NOTE}>{user.email}</p>
        </>
      ),
    },
    {
      title: translate('user', 'column_roles'),
      dataIndex: 'roles',
      width: 300,
      render: (roles: TypeUser['roles']) => <CompUserRoles roles={roles} />,
    },
    {
      title: translate('user', 'column_last_login'),
      key: 'last_login',
      width: 180,
      render: (_, user) => (
        <>
          <p>{user.last_login_at ? formatDateTime(user.last_login_at) : translate('user', 'never')}</p>
          {user.must_change_password ? <p className={NOTE}>{translate('user', 'temporary')}</p> : null}
        </>
      ),
    },
    {
      title: translate('user', 'column_status'),
      key: 'status',
      width: 160,
      render: (_, user) => (
        <>
          <CompUserStatus status={user.status} />
          <p className="pt-1 text-xs text-(--app-text-muted)">
            {translate('user', 'created_at', { date: formatDate(user.created_at) })}
          </p>
        </>
      ),
    },
    ...(canManage
      ? [
          {
            title: translate('category', 'actions'),
            key: 'actions',
            width: 110,
            render: (_: unknown, user: TypeUser) => {
              if (user.id === currentUserId) {
                return null;
              }
              const isActive = user.status === 'ACTIVE';
              return (
                <div className="flex">
                  <CompIconAction
                    danger={isActive}
                    icon={isActive ? Lock : LockOpen}
                    label={translate('user', isActive ? 'lock' : 'unlock')}
                    target={user.full_name}
                    onClick={() => onToggleLock(user)}
                  />
                  <CompIconAction
                    danger
                    icon={Trash2}
                    label={translate('common', 'delete')}
                    target={user.full_name}
                    onClick={() => onDelete(user)}
                  />
                </div>
              );
            },
          },
        ]
      : []),
  ];
}
