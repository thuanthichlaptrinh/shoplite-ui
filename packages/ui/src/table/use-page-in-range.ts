import { pageInRange } from '@repo/shared';
import { useEffect, useEffectEvent } from 'react';

type Options = {
  page: number;
  per_page: number;
  /** undefined while loading. */
  total: number | undefined;
  onLeave: (page: number) => void;
};

/** Deleting the last row of the last page leaves that page empty. Goes back to one that has rows. */
export function usePageInRange({ page, per_page, total, onLeave }: Options): void {
  const target = total === undefined ? page : pageInRange({ page, per_page, total });
  const leave = useEffectEvent(onLeave);

  useEffect(() => {
    if (target !== page) {
      leave(target);
    }
  }, [target, page]);
}
