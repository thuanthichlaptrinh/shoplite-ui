import { AxiosError, type AxiosResponse } from 'axios';
import { expect, it } from 'vitest';
import { toApiError } from '../src/api-error';

const answer = (status: number, data: unknown) =>
  toApiError(new AxiosError('', '', undefined, undefined, { status, data } as AxiosResponse)).code;

it('tells an unreachable server from one that answers with an error', () => {
  expect(toApiError(new AxiosError('Network Error')).code).toBe('NETWORK_ERROR');
  expect(answer(502, '<html>')).toBe('NETWORK_ERROR');
  expect(answer(500, { error: { code: 'INTERNAL_ERROR' } })).toBe('INTERNAL_ERROR');
  expect(answer(404, '')).toBe('HTTP_ERROR');
});
