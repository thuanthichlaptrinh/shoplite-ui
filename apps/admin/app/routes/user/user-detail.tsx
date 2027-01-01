import { ApiError } from '@repo/api';
import { formatDateTime, useLocale } from '@repo/shared';
import { CompCard, CompPageHeader, CompLoadError, CompButton } from '@repo/ui';
import { Spin, Timeline } from 'antd';
import { useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { CompAssignRolesModal } from '@/components/form/user/comp-assign-roles-modal';
import { CompLockUserModal } from '@/components/form/user/comp-lock-user-modal';
import { CompTemporaryPasswordModal } from '@/components/form/user/comp-temporary-password-modal';
import { CompUserFormModal } from '@/components/form/user/comp-user-form-modal';
import { useUserActions } from '@/components/form/user/use-user-actions';
import { CompUserRoles, CompUserStatus } from '@/components/tables/columns/column-user';
import { useCan, useSession } from '@/lib/auth/use-session';
import { useUserDetail } from '@/lib/hooks/user/use-user-detail';
import { translate } from '@/locales/translate';
import NotFoundPage from '@/routes/error/not-found';
import { isStaffRole, type TypeUserDetail } from '@/types/type-user';
import type { Route } from './+types/user-detail';

export default function UserDetailPage({ params }: Route.ComponentProps) {
  useLocale();
  const user = useUserDetail(Number(params.id));

  if (user.error instanceof ApiError && [400, 404].includes(user.error.status)) {
    return <NotFoundPage />;
  }
  if (user.isError) {
    return <CompLoadError onRetry={user.refetch} />;
  }
  return user.data ? <UserDetail user={user.data.data} /> : <Spin className="block! py-24 text-center" />;
}

const renderRow = (label: string, value: ReactNode) => (
  <div key={label} className="grid gap-1 sm:grid-cols-[11rem_1fr]">
    <dt className="text-(--app-text-muted)">{label}</dt>
    <dd className="min-w-0 break-words">{value}</dd>
  </div>
);

function UserDetail({ user }: { user: TypeUserDetail }) {
  const navigate = useNavigate();
  const can = useCan();
  const isSelf = useSession().user?.id === user.id;
  const [open, setOpen] = useState<'edit' | 'roles' | 'lock' | null>(null);
  const [password, setPassword] = useState<string | null>(null);
  const { unlock, confirmDelete, confirmRevoke, confirmReset } = useUserActions();
  const close = () => setOpen(null);
  const canManage = can('user.manage');
  const isActive = user.status === 'ACTIVE';

  return (
    <>
      <CompPageHeader
        title={user.full_name}
        actions={
          canManage && !isSelf ? (
            <div className="flex gap-2">
              <CompButton danger={isActive} onClick={() => (isActive ? setOpen('lock') : void unlock(user))}>
                {translate('user', isActive ? 'lock' : 'unlock')}
              </CompButton>
              <CompButton danger onClick={() => confirmDelete(user, () => navigate('/users', { replace: true }))}>
                {translate('common', 'delete')}
              </CompButton>
            </div>
          ) : null
        }
      />
      <div className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-5">
          <CompCard
            title={translate('user', 'column_user')}
            extra={
              canManage ? (
                <CompButton onClick={() => setOpen('edit')}>{translate('common', 'edit')}</CompButton>
              ) : undefined
            }
          >
            <dl className="flex flex-col gap-3">
              {renderRow(translate('user', 'email'), user.email)}
              {renderRow(translate('user', 'column_status'), <CompUserStatus status={user.status} />)}
              {renderRow(
                translate('user', 'column_last_login'),
                user.last_login_at ? formatDateTime(user.last_login_at) : translate('user', 'never'),
              )}
              {renderRow(translate('user', 'created_on'), formatDateTime(user.created_at))}
            </dl>
          </CompCard>
          <CompCard
            title={translate('user', 'column_roles')}
            extra={
              can('user.assign_role') && !isSelf ? (
                <CompButton onClick={() => setOpen('roles')}>{translate('user', 'change_roles')}</CompButton>
              ) : undefined
            }
          >
            <CompUserRoles roles={user.roles} />
          </CompCard>
          <CompCard title={translate('user', 'security')}>
            <dl className="flex flex-col gap-3">
              {renderRow(translate('user', 'sessions'), user.active_sessions)}
              {user.must_change_password ? renderRow(translate('user', 'temporary'), '✓') : null}
            </dl>
            {canManage ? (
              <div className="flex flex-wrap gap-2 pt-4">
                <CompButton onClick={() => confirmRevoke(user)}>{translate('user', 'revoke')}</CompButton>
                {user.roles.some(isStaffRole) && !isSelf ? (
                  <CompButton onClick={() => confirmReset(user, setPassword)}>{translate('user', 'reset')}</CompButton>
                ) : null}
              </div>
            ) : null}
          </CompCard>
        </div>
        <CompCard title={translate('user', 'changes')}>
          {user.recent_changes.length === 0 ? (
            <p className="text-(--app-text-muted)">{translate('user', 'changes_empty')}</p>
          ) : (
            <Timeline
              className="pt-2"
              items={user.recent_changes.map((change, index) => ({
                key: `${change.created_at}-${index}`,
                content: (
                  <>
                    <p className="font-medium">{translate('user', change.action)}</p>
                    {change.reason ? <p>{change.reason}</p> : null}
                    <p className="text-xs text-(--app-text-muted)">
                      {translate('user', 'change_by', {
                        name: change.actor_name,
                        date: formatDateTime(change.created_at),
                      })}
                    </p>
                  </>
                ),
              }))}
            />
          )}
        </CompCard>
      </div>
      {open === 'edit' ? <CompUserFormModal editing={user} onClose={close} /> : null}
      {open === 'roles' ? <CompAssignRolesModal user={user} onClose={close} /> : null}
      {open === 'lock' ? <CompLockUserModal user={user} onClose={close} /> : null}
      {password ? (
        <CompTemporaryPasswordModal name={user.full_name} password={password} onClose={() => setPassword(null)} />
      ) : null}
    </>
  );
}
