import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios';
import { ApiError, toApiError } from './api-error';

export type HttpAuth = {
  getToken: () => string | null;
  /** Resolves with a new token, or null when the user has to sign in again. */
  refresh: () => Promise<string | null>;
  /** The server refused: what the user may do has changed since it was last read. */
  onForbidden: () => void;
};

type Options = { baseURL: string; headers?: Record<string, string>; auth?: HttpAuth };
type RetriableConfig = InternalAxiosRequestConfig & { isRetry?: boolean };

/** Each method resolves with the response body. With `auth`, an expired access token is renewed unnoticed. */
export function createHttpApi({ baseURL, headers, auth }: Options) {
  const client = axios.create({ baseURL, headers, withCredentials: true });

  client.interceptors.request.use((config) => {
    const token = auth?.getToken();
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  });

  client.interceptors.response.use(undefined, async (cause) => {
    const error = toApiError(cause);
    const config: RetriableConfig | undefined = axios.isAxiosError(cause) ? cause.config : undefined;

    if (auth && config && error.code === 'UNAUTHENTICATED' && !config.isRetry && (await auth.refresh())) {
      config.isRetry = true;
      return client.request(config);
    }
    if (error.status === 403) {
      auth?.onForbidden();
    }
    throw error;
  });

  return {
    get: async <T>(url: string, config?: AxiosRequestConfig) => (await client.get<T>(url, config)).data,
    post: async <T>(url: string, body?: unknown, config?: AxiosRequestConfig) =>
      (await client.post<T>(url, body, config)).data,
    put: async <T>(url: string, body?: unknown) => (await client.put<T>(url, body)).data,
    delete: async (url: string, config?: AxiosRequestConfig): Promise<void> => {
      await client.delete(url, config);
    },
  };
}

export const isUnauthorized = (error: unknown): boolean =>
  error instanceof ApiError && (error.status === 401 || error.status === 403);
