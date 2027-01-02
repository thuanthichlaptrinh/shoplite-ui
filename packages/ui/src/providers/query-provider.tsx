import { ApiError } from '@repo/api';
import { subscribeLocale } from '@repo/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';

const MAX_RETRIES = 2;

/** For route loaders. Components use the hooks of TanStack Query. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // A 4xx answer will not change by asking again.
      retry: (failures, error) =>
        failures < MAX_RETRIES && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
    },
  },
});

// Some data, such as category names, comes in the reader's language.
subscribeLocale(() => queryClient.invalidateQueries());

/** Forgets everything that was loaded. */
export const clearQueries = () => queryClient.clear();

export function QueryProvider({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}
