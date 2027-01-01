import { useLocale } from '@repo/shared';
import { CompPageHeader } from '@repo/ui';
import { Spin } from 'antd';
import { CompLoadError } from '@/components/common/comp-load-error';
import { CompRoleForm } from '@/components/form/role/comp-role-form';
import { usePermissionGroups } from '@/lib/hooks/role/use-role';
import { translate } from '@/locales/translate';

export default function RoleCreatePage() {
  useLocale();
  const groups = usePermissionGroups();

  if (groups.isError) {
    return <CompLoadError onRetry={groups.refetch} />;
  }
  return (
    <>
      <CompPageHeader title={translate('role', 'create')} />
      {groups.data ? (
        <CompRoleForm editing={null} groups={groups.data.data} />
      ) : (
        <Spin className="block! py-24 text-center" />
      )}
    </>
  );
}
