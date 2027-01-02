import { ApiError } from './api-error';
import type { AuthApi, AuthMe, AuthTokens, ChangePasswordPayload, LoginPayload, RegisterPayload } from './auth-api';
import { isUnauthorized, type HttpAuth } from './create-http-api';

export type SessionState =
  /** Not asked yet. */
  { status: 'unknown'; user: null } | { status: 'guest'; user: null } | { status: 'signedIn'; user: AuthMe };

type Options = {
  api: AuthApi;
  /** Also reads what the user may do. Needed by the admin site only. */
  withPermissions?: boolean;
  /** The session is over, here or in another tab. What was loaded for this person must not be seen by the next. */
  onSignedOut?: () => void;
};

/** Remembers that there was a session, so visitors who never signed in cost no request. Holds no secret. */
const MARKER = 'shoplite-session';

const marker = {
  exists: () => {
    try {
      return localStorage.getItem(MARKER) !== null;
    } catch {
      return true;
    }
  },
  set: (isSignedIn: boolean) => {
    try {
      if (isSignedIn) {
        localStorage.setItem(MARKER, '1');
      } else {
        localStorage.removeItem(MARKER);
      }
    } catch {
      // Without storage the server is simply asked every time.
    }
  },
};

/**
 * One at a time across all tabs. The server takes a refresh token that is used twice for a stolen one and ends the
 * session, so two tabs must never send the same one.
 */
const exclusively = async (work: () => Promise<string | null>): Promise<string | null> =>
  typeof navigator !== 'undefined' && navigator.locks ? navigator.locks.request(MARKER, work) : work();

/** Who is signed in. The access token stays in this closure: not in storage, where any script could read it. */
export function createAuthSession({ api, withPermissions = false, onSignedOut }: Options) {
  let state: SessionState = { status: 'unknown', user: null };
  let token: string | null = null;
  let refreshing: Promise<string | null> | null = null;
  const listeners = new Set<() => void>();

  const setState = (next: SessionState) => {
    state = next;
    if (next.status !== 'unknown') {
      marker.set(next.status === 'signedIn');
    }
    listeners.forEach((listener) => listener());
  };

  const clear = () => {
    const wasSignedIn = state.status === 'signedIn';
    token = null;
    setState({ status: 'guest', user: null });
    if (wasSignedIn) {
      onSignedOut?.();
    }
  };

  // The browser tells the other tabs when the marker goes. A null key means that all of the storage was emptied.
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', ({ key, newValue }) => {
      if (state.status === 'signedIn' && newValue === null && (key === MARKER || key === null)) {
        clear();
      }
    });
  }

  const accept = async ({ access_token, user }: AuthTokens): Promise<AuthMe> => {
    const me = withPermissions ? (await api.me(access_token)).data : { ...user, permissions: [] };
    token = access_token;
    setState({ status: 'signedIn', user: me });
    return me;
  };

  /** Everybody who asks while one is under way gets the same answer. */
  const refresh = (): Promise<string | null> => {
    refreshing ??= exclusively(async () => {
      try {
        await accept((await api.refresh()).data);
      } catch (error) {
        // No connection is no reason to sign anybody out.
        if (!isUnauthorized(error)) {
          throw error;
        }
        clear();
      }
      return token;
    }).finally(() => {
      refreshing = null;
    });
    return refreshing;
  };

  const reloadUser = async () => {
    if (token && withPermissions) {
      const { data } = await api.me(token);
      setState({ status: 'signedIn', user: data });
    }
  };

  const http: HttpAuth = {
    getToken: () => token,
    refresh,
    onForbidden: () => {
      reloadUser().catch(() => undefined);
    },
  };

  return {
    http,
    getState: () => state,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    /** Call it before showing anything that depends on who is signed in. Asks the server only once. */
    restore: async (): Promise<SessionState> => {
      if (state.status === 'unknown') {
        if (marker.exists()) {
          await refresh();
        } else {
          clear();
        }
      }
      return state;
    },
    signIn: async (payload: LoginPayload) => accept((await api.login(payload)).data),
    register: async (payload: RegisterPayload) => accept((await api.register(payload)).data),
    changePassword: async (payload: ChangePasswordPayload) => {
      const send = async (current: string | null) => accept((await api.changePassword(current ?? '', payload)).data);
      try {
        return await send(token);
      } catch (error) {
        if (error instanceof ApiError && error.code === 'UNAUTHENTICATED') {
          return send(await refresh());
        }
        throw error;
      }
    },
    /** Signs out here even when the server cannot be reached. */
    signOut: async () => {
      try {
        await api.logout();
      } finally {
        clear();
      }
    },
  };
}

export type AuthSession = ReturnType<typeof createAuthSession>;
