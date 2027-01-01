import type { TypePermission, TypePermissionGroup } from '@/types/type-role';

/**
 * Ticking "suspend shops" also ticks "view shops", which it makes no sense without. Unticking "view shops" takes away
 * everything that needs it.
 */
export function togglePermissions(
  selected: readonly TypePermission[],
  codes: readonly TypePermission[],
  isChecked: boolean,
  groups: readonly TypePermissionGroup[],
): TypePermission[] {
  const all = groups.flatMap(({ permissions }) => permissions);
  const next = new Set(selected);

  for (const code of codes) {
    if (isChecked) {
      next.add(code);
      all.find((item) => item.code === code)?.requires.forEach((needed) => next.add(needed));
    } else {
      next.delete(code);
      all.filter(({ requires }) => requires.includes(code)).forEach((item) => next.delete(item.code));
    }
  }
  return all.map(({ code }) => code).filter((code) => next.has(code));
}
