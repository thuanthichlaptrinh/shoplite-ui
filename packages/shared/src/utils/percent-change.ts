/** Percent change, rounded. null when there is nothing to compare with. */
export function percentChange(current: number, previous: number): number | null {
  return previous > 0 ? Math.round((current / previous - 1) * 100) : null;
}
