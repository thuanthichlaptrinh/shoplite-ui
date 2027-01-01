import { useSyncExternalStore } from 'react';
import { session } from '@/api/session';
import type { TypePermission } from '@/types/type-role';

export const useSession = () => useSyncExternalStore(session.subscribe, session.getState);

/** For showing and hiding things. The server checks every request again. */
export function useCan(): (permission: TypePermission) => boolean {
  const { user } = useSession();
  return (permission) => user?.permissions.includes(permission) ?? false;
}
