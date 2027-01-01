import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router';

export type CountCard = {
  title: string;
  icon: LucideIcon;
  /** Two figures. Each leads to the list it counts, when that list exists. */
  items: { label: string; count: number; to?: string }[];
};

export function CompCountCards({ cards }: { cards: CountCard[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ title, icon: Icon, items }) => (
        <li key={title} className="rounded-xl bg-(--app-bg-subtle)">
          <h2 className="flex items-center gap-3 border-b border-(--app-border) p-3 font-medium">
            <span className="rounded-lg bg-(--app-primary-soft) p-2 text-(--app-primary)">
              <Icon className="size-5" />
            </span>
            {title}
          </h2>
          <div className="grid grid-cols-2 divide-x divide-(--app-border) py-3">
            {items.map(({ label, count, to }) => {
              const figure = (
                <>
                  <span className="block text-xl font-bold">{count}</span>
                  <span className="text-sm text-(--app-text-muted) group-hover:text-(--app-primary)">{label}</span>
                </>
              );
              return to ? (
                <Link
                  key={label}
                  to={to}
                  className="group px-2 text-center text-(--app-text-strong) hover:text-(--app-primary)"
                >
                  {figure}
                </Link>
              ) : (
                <div key={label} className="px-2 text-center">
                  {figure}
                </div>
              );
            })}
          </div>
        </li>
      ))}
    </ul>
  );
}
