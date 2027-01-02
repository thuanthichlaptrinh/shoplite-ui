import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../src/api-error';
import type { AuthApi } from '../src/auth-api';
import { createAuthSession } from '../src/create-auth-session';

const user = { id: 1, email: 'a@example.com', full_name: 'A', roles: ['BUYER'], must_change_password: false };
let issued = 0;
const tokens = async () => ({ data: { access_token: `token-${(issued += 1)}`, expires_in: 900, user } });

const createApi = (changes: Partial<AuthApi> = {}) =>
  ({
    login: vi.fn(tokens),
    refresh: vi.fn(tokens),
    logout: vi.fn(async () => undefined),
    me: vi.fn(async () => ({ data: { ...user, permissions: ['shop.view'] } })),
    ...changes,
  }) as unknown as AuthApi;

describe('createAuthSession', () => {
  it('sends one refresh for everybody who needs it at the same time', async () => {
    const api = createApi();
    const { http } = createAuthSession({ api });

    const answers = await Promise.all([http.refresh(), http.refresh(), http.refresh()]);

    expect(api.refresh).toHaveBeenCalledTimes(1);
    expect(new Set(answers).size).toBe(1);
  });

  it('becomes a guest when the server refuses the session', async () => {
    const api = createApi({ refresh: vi.fn().mockRejectedValue(new ApiError(401, 'REFRESH_TOKEN_INVALID')) });
    const session = createAuthSession({ api });
    await session.signIn({ email: '', password: '' });

    expect(await session.http.refresh()).toBeNull();
    expect(session.getState().status).toBe('guest');
  });

  it('keeps the user signed in when only the connection is lost', async () => {
    const api = createApi({ refresh: vi.fn().mockRejectedValue(new ApiError(0, 'NETWORK_ERROR')) });
    const session = createAuthSession({ api });
    await session.signIn({ email: '', password: '' });

    await expect(session.http.refresh()).rejects.toThrow('NETWORK_ERROR');
    expect(session.getState().status).toBe('signedIn');
  });

  it('reads the permissions only where they are used', async () => {
    const api = createApi();
    const buyer = createAuthSession({ api });
    const staff = createAuthSession({ api, withPermissions: true });

    expect((await buyer.signIn({ email: '', password: '' })).permissions).toEqual([]);
    expect(api.me).not.toHaveBeenCalled();
    expect((await staff.signIn({ email: '', password: '' })).permissions).toEqual(['shop.view']);
  });

  it('signs out on this device even when the server does not answer', async () => {
    const api = createApi({ logout: vi.fn().mockRejectedValue(new ApiError(0, 'NETWORK_ERROR')) });
    const session = createAuthSession({ api });
    await session.signIn({ email: '', password: '' });

    await expect(session.signOut()).rejects.toThrow();
    expect(session.getState().status).toBe('guest');
    expect(session.http.getToken()).toBeNull();
  });

  it('follows when another tab signs out', async () => {
    const listeners: ((event: Partial<StorageEvent>) => void)[] = [];
    vi.stubGlobal('window', {
      addEventListener: (_: string, listener: (typeof listeners)[number]) => listeners.push(listener),
    });
    const onSignedOut = vi.fn();
    const session = createAuthSession({ api: createApi(), onSignedOut });
    vi.unstubAllGlobals();
    await session.signIn({ email: '', password: '' });

    listeners.forEach((tell) => tell({ key: 'shoplite-locale', newValue: null }));
    expect(session.getState().status).toBe('signedIn');
    listeners.forEach((tell) => tell({ key: 'shoplite-session', newValue: null }));
    expect(session.getState().status).toBe('guest');
    expect(session.http.getToken()).toBeNull();
    expect(onSignedOut).toHaveBeenCalledOnce();
  });
});
