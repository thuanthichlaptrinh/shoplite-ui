type Paged = { page: number; per_page: number; total: number };

/** The page to show instead of `page`, when that one is past the end: the last one, or the first of an empty list. */
export function pageInRange({ page, per_page, total }: Paged): number {
  return Math.min(page, Math.max(Math.ceil(total / per_page), 1));
}
