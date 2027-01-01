import { cn } from '@repo/shared';
import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

type CompChangeProps = {
  /** null shows nothing to compare with. */
  value: number | null;
  /** For figures where less is better, such as cancellations. */
  lowerIsBetter?: boolean;
  /** Replaces "12%". */
  text?: string;
};

/** The arrow and the sign carry the meaning, the colour only repeats it. */
export function CompChange({ value, lowerIsBetter = false, text }: CompChangeProps) {
  if (value === null) {
    return <span className="text-(--app-text-muted)">–</span>;
  }
  const isGood = lowerIsBetter ? value < 0 : value > 0;
  const Icon = value === 0 ? Minus : value > 0 ? ArrowUpRight : ArrowDownRight;
  const color = value === 0 ? 'text-(--app-text-muted)' : isGood ? 'text-(--app-success)' : 'text-(--app-danger)';

  return (
    <span className={cn('inline-flex items-center gap-0.5 font-medium', color)}>
      <Icon className="size-3.5" />
      {value > 0 ? '+' : ''}
      {text ?? `${value}%`}
    </span>
  );
}
