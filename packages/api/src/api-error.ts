import { isAxiosError } from 'axios';

export type ApiErrorDetail = {
  field: string;
  rule: string;
  message_key: string;
  params: Record<string, unknown>;
};

type ErrorBody = {
  error?: { code?: string; message?: string; details?: ApiErrorDetail[]; trace_id?: string };
};

/** Every failed request rejects with this, whether the server answered or not. */
export class ApiError extends Error {
  constructor(
    /** 0 when the server could not be reached. */
    readonly status: number,
    readonly code: string,
    readonly details: ApiErrorDetail[] = [],
    readonly traceId?: string,
  ) {
    super(code);
    this.name = 'ApiError';
  }
}

export function toApiError(error: unknown): ApiError {
  if (!isAxiosError<ErrorBody>(error) || !error.response) {
    return new ApiError(0, 'NETWORK_ERROR');
  }

  const { status, data } = error.response;
  const body = data?.error;
  // A 5xx without our envelope comes from whatever stands in front of the server, which then could not be reached.
  const fallback = status >= 500 ? 'NETWORK_ERROR' : 'HTTP_ERROR';
  return new ApiError(status, body?.code ?? fallback, body?.details ?? [], body?.trace_id);
}
