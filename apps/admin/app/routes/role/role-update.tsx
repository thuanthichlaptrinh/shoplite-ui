import { ApiError } from '@repo/api';
import { useLocale } from '@repo/shared';
import { CompPageHeader } from '@repo/ui';
import { Spin } from 'antd';
import { CompLoadError } from '@/components/common/comp-load-error';
import { CompRoleForm } from '@/components/form/role/comp-role-form';
import { useCan } from '@/lib/auth/use-session';
import { usePermissionGroups, useRole } from '@/lib/hooks/role/use-role';
import { translate } from '@/locales/translate';
import NotFoundPage from '@/routes/error/not-found';
import type { Route } from './+types/role-update';

export default function RoleUpdatePage({ params }: Route.ComponentProps) {
  useLocale();
  const can = useCan();
  const role = useRole(Number(params.id));
  const groups = usePermissionGroups();

  if (role.error instanceof ApiError && [400, 404].includes(role.error.status)) {
    return <NotFoundPage />;
  }
  if (role.isError || groups.isError) {
    return <CompLoadError onRetry={() => void Promise.all([role.refetch(), groups.refetch()])} />;
  }
  if (!role.data || !groups.data) {
    return <Spin className="block! py-24 text-center" />;
  }
  const isEditable = can('role.manage') && !role.data.data.is_system;
  return (
    <>
      <CompPageHeader title={`${translate('role', isEditable ? 'update' : 'view')}: ${role.data.data.name}`} />
      <CompRoleForm key={params.id} editing={role.data.data} groups={groups.data.data} />
    </>
  );
}
