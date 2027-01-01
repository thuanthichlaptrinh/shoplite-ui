import { cn } from '@repo/shared';
import type { ReactNode } from 'react';

type CompCardProps = {
  title?: string;
  hint?: string;
  extra?: ReactNode;
  className?: string;
  children: ReactNode;
};

export function CompCard({ title, hint, extra, className = '', children }: CompCardProps) {
  return (
    <section className={cn('min-w-0 rounded-xl border border-(--app-border) bg-(--app-bg-card) p-5', className)}>
      {title ? (
        <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-medium text-(--app-text-strong)">{title}</h2>
            {hint ? <p className="pt-0.5 text-sm text-(--app-text-muted)">{hint}</p> : null}
          </div>
          {extra}
        </header>
      ) : null}
      {children}
    </section>
  );
}
