import { cn } from '@repo/shared';
type CompLogoProps = {
  /** `onPrimary` for the coloured header, `onSurface` for a white one. */
  tone?: 'onPrimary' | 'onSurface';
  size?: 'normal' | 'small';
  /** `auto` hides the name on phones. */
  showName?: 'auto' | 'always' | 'never';
};

const TONES = {
  onPrimary: { ink: 'fill-(--app-on-primary)', line: 'stroke-(--app-primary)' },
  onSurface: { ink: 'fill-(--app-brand)', line: 'stroke-(--app-bg-card)' },
} as const;

/** ShopLite's own mark: a small shop under a striped awning. Also in public/favicon.svg. */
export function CompLogo({ tone = 'onPrimary', size = 'normal', showName = 'auto' }: CompLogoProps) {
  const { ink, line } = TONES[tone];

  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 48 48" className={cn('size-9 shrink-0', size === 'normal' ? 'lg:size-12' : null)} aria-hidden>
        <path d="M8 23h32v17a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4z" className={ink} />
        <path d="M17 31c1.6 3.4 4 5 7 5s5.4-1.6 7-5" className={cn('fill-none stroke-3', line)} strokeLinecap="round" />
        <path d="M10 4h28l6 14v3a5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0 5 5 0 0 1-10 0v-3z" className={ink} />
        <path
          d="M16.5 4H24v17a5 5 0 0 1-10 0v-3zM31.5 4H38l6 14v3a5 5 0 0 1-10 0v-3z"
          className="fill-(--app-accent)"
        />
        <path
          d="M4 26.5c3.5 2 7 1.5 10-.5 3 2 7 2 10 0 3 2 7 2 10 0 3 2 6.5 2.5 10 .5"
          className={cn('fill-none stroke-[1.5]', line)}
          strokeLinecap="round"
        />
      </svg>
      {showName === 'never' ? null : (
        <span
          className={cn(
            'leading-none tracking-tight',
            size === 'normal' ? 'text-2xl lg:text-[1.75rem]' : 'text-xl',
            showName === 'auto' ? 'hidden sm:inline' : null,
          )}
        >
          <span className="font-bold">Shop</span>
          <span className="font-normal">Lite</span>
        </span>
      )}
    </span>
  );
}
