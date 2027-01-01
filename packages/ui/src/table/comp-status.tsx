import { cn } from '@repo/shared';
const TONES = {
  neutral: 'bg-(--app-bg-subtle) text-(--app-text-muted)',
  info: 'bg-(--app-primary-soft) text-(--app-primary)',
  success: 'bg-(--app-success)/12 text-(--app-success)',
  warning: 'bg-(--app-warning)/14 text-[color-mix(in_srgb,var(--app-warning)_72%,black)]',
  danger: 'bg-(--app-danger)/10 text-(--app-danger)',
} as const;

export type StatusTone = keyof typeof TONES;

export function CompStatus({ tone, label }: { tone: StatusTone; label: string }) {
  return (
    <span
      className={cn(
        'inline-block rounded-md px-2 py-1.5 text-xs leading-none font-medium whitespace-nowrap',
        TONES[tone],
      )}
    >
      {label}
    </span>
  );
}
