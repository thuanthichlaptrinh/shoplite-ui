import { useEffect, useState } from 'react';

const SLOT_MS = 2 * 60 * 60 * 1000;

const pad = (value: number) => String(value).padStart(2, '0');

/** Time left in the current two-hour slot as [hours, minutes, seconds]. The real end time comes with M7. */
export function useCountdown(): [string, string, string] {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const seconds = Math.floor((SLOT_MS - (now % SLOT_MS)) / 1000);
  return [pad(Math.floor(seconds / 3600)), pad(Math.floor((seconds % 3600) / 60)), pad(seconds % 60)];
}
