import { createHttpApi } from './create-http-api';

export type AuthUser = {
  id: number;
  email: string;
  full_name: string;
  roles: string[];
  must_change_password: boolean;
};

type Data<T> = { data: T };
export type AuthTokens = { access_token: string; expires_in: number; user: AuthUser };
export type AuthMe = AuthUser & { permissions: string[] };
export type LoginPayload = { email: string; password: string };
export type RegisterPayload = LoginPayload & { full_name: string };
export type ChangePasswordPayload = { current_password: string; new_password: string };

/** /api/v1/auth of shoplite-api. The refresh token is a cookie that JavaScript never sees. */
export type AuthApi = {
  login: (payload: LoginPayload) => Promise<Data<AuthTokens>>;
  register: (payload: RegisterPayload) => Promise<Data<AuthTokens>>;
  refresh: () => Promise<Data<AuthTokens>>;
  logout: () => Promise<void>;
  me: (token: string) => Promise<Data<AuthMe>>;
  changePassword: (token: string, payload: ChangePasswordPayload) => Promise<Data<AuthTokens>>;
};

/** Which site is asking. The server keeps one refresh cookie for each, because browsers share cookies between ports. */
export type AppName = 'admin' | 'seller' | 'buyer';

export function createAuthApi(baseURL: string, app: AppName): AuthApi {
  // Without `auth`: a 401 here means "wrong password" or "sign in again", never "renew the token".
  const http = createHttpApi({ baseURL, headers: { 'X-App': app } });
  const url = (path: string) => `/api/v1/auth/${path}`;
  const bearer = (token: string) => ({ headers: { Authorization: `Bearer ${token}` } });

  return {
    login: (payload) => http.post(url('login'), payload),
    register: (payload) => http.post(url('register'), payload),
    refresh: () => http.post(url('refresh')),
    logout: () => http.post(url('logout')),
    me: (token) => http.get(url('me'), bearer(token)),
    changePassword: (token, payload) => http.post(url('password/change'), payload, bearer(token)),
  };
}
