import { startMockSession } from '@/mocks/db';

/** Stands in for POST /auth/login until M2. No password is asked for or stored. */
export function apiStartSampleSession(hasShop: boolean): void {
  startMockSession(hasShop);
}
