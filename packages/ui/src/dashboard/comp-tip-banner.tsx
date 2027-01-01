import { Megaphone } from 'lucide-react';
import { Link } from 'react-router';
import { CompButton } from '../button/comp-button';

type CompTipBannerProps = { title: string; text: string; actionLabel: string; to: string };

/** The one thing worth doing next. */
export function CompTipBanner({ title, text, actionLabel, to }: CompTipBannerProps) {
  return (
    <section className="relative flex flex-wrap items-center gap-4 overflow-hidden rounded-xl bg-(--app-primary) px-5 py-4 text-(--app-on-primary)">
      <span aria-hidden className="absolute -top-16 right-10 size-52 rounded-full bg-white/10" />
      <span aria-hidden className="absolute -right-10 -bottom-20 size-52 rounded-full bg-white/10" />
      <span className="rounded-full bg-white/15 p-3">
        <Megaphone className="size-5" />
      </span>
      <div className="min-w-52 flex-1">
        <h2 className="text-base font-medium">{title}</h2>
        <p className="text-sm opacity-85">{text}</p>
      </div>
      <Link to={to} className="relative">
        <CompButton tabIndex={-1} className="border-none font-medium text-(--app-primary)">
          {actionLabel}
        </CompButton>
      </Link>
    </section>
  );
}
