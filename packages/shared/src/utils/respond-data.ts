import type { TypeDataResponse } from '../types/type-response';

/** The success envelope of shoplite-api, for data that does not come straight from it. */
export const respondData = <T>(data: T): TypeDataResponse<T> => ({ data });
