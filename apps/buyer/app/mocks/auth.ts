import { respondData, type TypeDataResponse } from '@repo/shared';
import { ApiError, type AuthApi, type AuthTokens, type RegisterPayload } from '@repo/api';

// Stands in for /auth of shoplite-api. Accounts last until the page is reloaded; who is signed in lasts as long as
// the tab. Passwords are never written to storage.

const SESSION_KEY = 'shoplite-buyer-sample-user';
type StoredUser = Pick<AuthTokens['user'], 'id' | 'email' | 'full_name'>;

const accounts = new Map<string, StoredUser & { password: string }>();

const fail = (status: number, code: string, field?: string, rule?: string) =>
  new ApiError(status, code, field && rule ? [{ field, rule, message_key: `validation.${rule}`, params: {} }] : []);

function tokensFor({ id, email, full_name }: StoredUser): TypeDataResponse<AuthTokens> {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id, email, full_name }));
  return {
    data: {
      access_token: 'sample',
      expires_in: 900,
      user: { id, email, full_name, roles: ['BUYER'], must_change_password: false },
    },
  };
}

function currentUser(): StoredUser {
  const saved = sessionStorage.getItem(SESSION_KEY);
  if (!saved) {
    throw fail(401, 'REFRESH_TOKEN_INVALID');
  }
  return JSON.parse(saved) as StoredUser;
}

function add({ email, password, full_name }: RegisterPayload) {
  const key = email.trim().toLowerCase();
  const account = { id: accounts.size + 1, email: key, full_name: full_name.trim(), password };
  accounts.set(key, account);
  return account;
}

export const mockAuthApi: AuthApi = {
  async login({ email, password }) {
    const account = accounts.get(email.trim().toLowerCase());
    if (!account || account.password !== password) {
      throw fail(401, 'INVALID_CREDENTIALS');
    }
    return tokensFor(account);
  },
  async register(payload) {
    if (accounts.has(payload.email.trim().toLowerCase())) {
      throw fail(422, 'VALIDATION_FAILED', 'email', 'unique');
    }
    return tokensFor(add(payload));
  },
  async refresh() {
    return tokensFor(currentUser());
  },
  async logout() {
    sessionStorage.removeItem(SESSION_KEY);
  },
  async me() {
    return respondData({ ...tokensFor(currentUser()).data.user, permissions: [] });
  },
  async changePassword() {
    return tokensFor(currentUser());
  },
};
