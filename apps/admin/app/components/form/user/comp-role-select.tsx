import { Select, type SelectProps } from 'antd';
import { useAssignableRoles } from '@/lib/hooks/role/use-assignable-roles';

/** Only the roles that the signed-in person may give. */
export function CompRoleSelect(props: SelectProps<number[]>) {
  const roles = useAssignableRoles();
  return (
    <Select
      mode="multiple"
      showSearch={{ optionFilterProp: 'label' }}
      loading={roles.isPending}
      options={roles.data?.data.map(({ id, name }) => ({ value: id, label: name }))}
      {...props}
    />
  );
}
