import { cn } from '@repo/shared';
import type { LucideIcon } from 'lucide-react';

const COLORS = {
  primary: 'bg-(--app-primary)',
  success: 'bg-(--app-success)',
  warning: 'bg-(--app-warning)',
  danger: 'bg-(--app-danger)',
  neutral: 'bg-(--app-text-muted)',
} as const;

type CompOverviewStripProps = {
  icon: LucideIcon;
  label: string;
  value: string;
  /** Follows the total of the parts, for example "products on sale". */
  totalLabel: string;
  parts: { label: string; count: number; color: keyof typeof COLORS }[];
};

/** Above a table: one headline figure, and how its rows split up. */
export function CompOverviewStrip({ icon: Icon, label, value, totalLabel, parts }: CompOverviewStripProps) {
  const total = parts.reduce((sum, part) => sum + part.count, 0);

  return (
    <section className="flex min-h-18 flex-wrap items-center gap-x-10 gap-y-5">
      <div className="flex items-center gap-4">
        <span className="rounded-full bg-(--app-primary-soft) p-3 text-(--app-primary)">
          <Icon className="size-5" />
        </span>
        <div>
          <h2 className="text-xs text-(--app-text-muted) uppercase">{label}</h2>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
      <div className="w-full max-w-sm border-(--app-border) sm:border-l sm:pl-10">
        <p>
          <strong className="text-lg">{total}</strong>{' '}
          <span className="text-sm text-(--app-text-muted)">{totalLabel}</span>
        </p>
        <div aria-hidden className="my-2 flex h-1.5 gap-0.5 overflow-hidden rounded-full bg-(--app-border)">
          {parts.map((part) =>
            part.count > 0 ? (
              // eslint-disable-next-line no-restricted-syntax -- the width is the data
              <span key={part.label} className={COLORS[part.color]} style={{ flexGrow: part.count }} />
            ) : null,
          )}
        </div>
        <ul className="flex flex-wrap gap-x-5 text-xs text-(--app-text-muted)">
          {parts.map((part) => (
            <li key={part.label} className="flex items-center gap-1.5">
              <span className={cn('size-2 rounded-full', COLORS[part.color])} />
              {part.label}: <strong className="font-medium text-(--app-text-strong)">{part.count}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
