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
  return new ApiError(status, body?.code ?? 'HTTP_ERROR', body?.details ?? [], body?.trace_id);
}
