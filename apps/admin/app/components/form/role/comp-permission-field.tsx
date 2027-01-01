import { Checkbox, Tooltip } from 'antd';
import { togglePermissions } from '@/lib/permission-choice';
import { translate } from '@/locales/translate';
import type { TypePermission, TypePermissionGroup } from '@/types/type-role';

type Props = {
  groups: TypePermissionGroup[];
  disabled: boolean;
  /** ROLE-05: nobody gives, or takes away, what they do not have themselves. */
  canGive: (permission: TypePermission) => boolean;
  /** Filled in by Form.Item. */
  value?: TypePermission[];
  onChange?: (value: TypePermission[]) => void;
};

export function CompPermissionField({ groups, disabled, canGive, value = [], onChange }: Props) {
  const toggle = (codes: TypePermission[], isChecked: boolean) =>
    onChange?.(togglePermissions(value, codes, isChecked, groups));

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {groups.map(({ group, permissions }) => {
        const codes = permissions.map(({ code }) => code);
        const selected = codes.filter((code) => value.includes(code));
        const isGroupLocked = disabled || !codes.every(canGive);

        return (
          <section key={group} className="rounded-lg border border-(--app-border)">
            <h3 className="border-b border-(--app-border) bg-(--app-bg-subtle) px-4 py-2.5">
              <Checkbox
                disabled={isGroupLocked}
                checked={selected.length === codes.length}
                indeterminate={selected.length > 0 && selected.length < codes.length}
                onChange={(event) => toggle(codes, event.target.checked)}
              >
                <span className="font-medium">{translate('permission', group)}</span>
              </Checkbox>
            </h3>
            <ul className="flex flex-col gap-2 px-4 py-3">
              {codes.map((code) => (
                <li key={code}>
                  <Tooltip title={!disabled && !canGive(code) ? translate('role', 'not_yours') : null}>
                    <Checkbox
                      disabled={disabled || !canGive(code)}
                      checked={value.includes(code)}
                      onChange={(event) => toggle([code], event.target.checked)}
                    >
                      {translate('permission', code)}
                    </Checkbox>
                  </Tooltip>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
