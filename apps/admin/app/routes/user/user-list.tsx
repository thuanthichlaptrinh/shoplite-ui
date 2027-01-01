import { readOneOf, readPositive, updateSearch, useLocale } from '@repo/shared';
import { CompCard, CompPageHeader } from '@repo/ui';
import { Button, Empty, Input, Select, Table, Tabs } from 'antd';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { CompLoadError } from '@/components/common/comp-load-error';
import { CompLockUserModal } from '@/components/form/user/comp-lock-user-modal';
import { CompTemporaryPasswordModal } from '@/components/form/user/comp-temporary-password-modal';
import { CompUserFormModal } from '@/components/form/user/comp-user-form-modal';
import { useUserActions } from '@/components/form/user/use-user-actions';
import { columnUsers } from '@/components/tables/columns/column-user';
import { ROWS_PER_PAGE } from '@/config/query-setting';
import { useCan, useSession } from '@/lib/auth/use-session';
import { useRoleList } from '@/lib/hooks/role/use-role';
import { useUserList } from '@/lib/hooks/user/use-user';
import { translate } from '@/locales/translate';
import { USER_STATUSES, type TypeUser } from '@/types/type-user';

const KEYWORD_MAX_LENGTH = 100;
const ALL = 'all';

export default function UserListPage() {
  useLocale();
  const can = useCan();
  const { user: me } = useSession();
  const [search, setSearch] = useSearchParams();
  const [isCreating, setIsCreating] = useState(false);
  const [locking, setLocking] = useState<TypeUser | null>(null);
  const [issued, setIssued] = useState<{ name: string; password: string } | null>(null);
  const { unlock, confirmDelete } = useUserActions();

  const params = {
    page: readPositive(search, 'page') ?? 1,
    per_page: ROWS_PER_PAGE,
    status: readOneOf(search, 'status', USER_STATUSES),
    role_id: readPositive(search, 'role_id'),
    keyword: search.get('keyword') ?? undefined,
  };
  const users = useUserList(params);
  const roles = useRoleList({ enabled: can('role.view') });
  const change = (changes: Record<string, string | number | undefined>) => setSearch(updateSearch(search, changes));

  return (
    <>
      <CompPageHeader
        title={translate('user', 'title')}
        actions={
          can('user.manage') && can('user.assign_role') ? (
            <Button type="primary" icon={<Plus className="size-4" />} onClick={() => setIsCreating(true)}>
              {translate('user', 'create')}
            </Button>
          ) : null
        }
      />
      <CompCard>
        <Tabs
          activeKey={params.status ?? ALL}
          items={[
            { key: ALL, label: translate('user', 'tab_all') },
            ...USER_STATUSES.map((status) => ({ key: status, label: translate('user', `status_${status}`) })),
          ]}
          onChange={(status) => change({ status: status === ALL ? undefined : status })}
        />
        <div className="flex flex-wrap gap-3 pb-4">
          <Input.Search
            // Follows the address when the user goes back.
            key={params.keyword}
            allowClear
            className="max-w-80"
            defaultValue={params.keyword}
            maxLength={KEYWORD_MAX_LENGTH}
            placeholder={translate('user', 'search')}
            onSearch={(keyword) => change({ keyword: keyword.trim() })}
          />
          {can('role.view') ? (
            <Select
              allowClear
              showSearch={{ optionFilterProp: 'label' }}
              className="w-52"
              aria-label={translate('user', 'filter_role')}
              placeholder={translate('user', 'filter_role')}
              value={roles.data ? params.role_id : undefined}
              options={roles.data?.data.map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(roleId: number | undefined) => change({ role_id: roleId })}
            />
          ) : null}
        </div>
        {users.isError ? (
          <CompLoadError onRetry={users.refetch} />
        ) : (
          <Table
            rowKey="id"
            loading={users.isPending || users.isPlaceholderData}
            columns={columnUsers({
              currentUserId: me?.id,
              canManage: can('user.manage'),
              onToggleLock: (user) => (user.status === 'ACTIVE' ? setLocking(user) : void unlock(user)),
              onDelete: (user) => confirmDelete(user),
            })}
            dataSource={users.data?.data}
            locale={{ emptyText: <Empty className="py-10" description={translate('user', 'empty')} /> }}
            scroll={{ x: 960 }}
            pagination={{
              current: params.page,
              pageSize: params.per_page,
              total: users.data?.meta.total,
              showSizeChanger: false,
              showTotal: (count) => translate('common', 'total', { count }),
              onChange: (page) => change({ page }),
            }}
          />
        )}
      </CompCard>
      {isCreating ? (
        <CompUserFormModal editing={null} onClose={() => setIsCreating(false)} onCreated={setIssued} />
      ) : null}
      {locking ? <CompLockUserModal user={locking} onClose={() => setLocking(null)} /> : null}
      {issued ? <CompTemporaryPasswordModal {...issued} onClose={() => setIssued(null)} /> : null}
    </>
  );
}
