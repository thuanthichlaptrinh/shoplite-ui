import axios, { type AxiosRequestConfig } from 'axios';
import { toApiError } from './api-error';

/** Each method resolves with the response body. */
export function createHttpApi({ baseURL }: { baseURL: string }) {
  const client = axios.create({ baseURL, withCredentials: true });
  client.interceptors.response.use(undefined, (error) => Promise.reject(toApiError(error)));

  return {
    get: async <T>(url: string, config?: AxiosRequestConfig) => (await client.get<T>(url, config)).data,
    post: async <T>(url: string, body?: unknown) => (await client.post<T>(url, body)).data,
    put: async <T>(url: string, body?: unknown) => (await client.put<T>(url, body)).data,
    delete: async (url: string, config?: AxiosRequestConfig): Promise<void> => {
      await client.delete(url, config);
    },
  };
}
