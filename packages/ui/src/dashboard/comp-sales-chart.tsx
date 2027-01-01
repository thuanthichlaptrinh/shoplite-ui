import { formatCount, formatDay, formatPrice, cn } from '@repo/shared';
import { niceCeiling } from './nice-ceiling';

/** `previous_revenue` is the same position in the period before. */
export type SalesDay = { date: string; revenue: number; previous_revenue: number; orders: number };

export type SalesChartLabels = {
  chart: string;
  thisPeriod: string;
  previousPeriod: string;
  orders: (count: number) => string;
};

const TICKS = [1, 0.5, 0] as const;
/** The drawing is a 100 x 100 square stretched over the plot, so x and y are percentages. */
const SIZE = 100;

/** Two areas on one scale. Plain SVG: a chart library would weigh more than the rest of the page. */
export function CompSalesChart({ days, labels }: { days: SalesDay[]; labels: SalesChartLabels }) {
  const ceiling = niceCeiling(Math.max(...days.flatMap((day) => [day.revenue, day.previous_revenue])));
  const column = SIZE / days.length;
  // Points sit in the middle of their day, right under the label and the hover area.
  const xOf = (index: number) => (index + 0.5) * column;
  const yOf = (value: number) => SIZE - (value / ceiling) * SIZE;
  const line = (key: 'revenue' | 'previous_revenue') =>
    days.map((day, index) => `${xOf(index)},${yOf(day[key])}`).join(' ');
  const area = (key: 'revenue' | 'previous_revenue') => `${xOf(0)},100 ${line(key)} ${xOf(days.length - 1)},100`;

  return (
    <figure aria-label={labels.chart}>
      <figcaption className="flex gap-5 pb-4 text-xs text-(--app-text-muted)">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 bg-(--app-primary)" />
          {labels.thisPeriod}
        </span>
        <span className="flex items-center gap-2">
          <span className="w-5 border-t-2 border-dashed border-(--app-text-muted)" />
          {labels.previousPeriod}
        </span>
      </figcaption>
      <div className="grid h-52 grid-cols-[2.5rem_1fr] gap-x-3">
        <div
          aria-hidden
          className="flex flex-col justify-between text-right text-xs leading-none text-(--app-text-muted)"
        >
          {TICKS.map((tick) => (
            <span key={tick}>{formatCount(ceiling * tick)}</span>
          ))}
        </div>
        <div className="relative my-1.5">
          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {TICKS.map((tick) => (
              <line
                key={tick}
                x1="0"
                x2="100"
                y1={tick * SIZE}
                y2={tick * SIZE}
                className="stroke-(--app-border)"
                vectorEffect="non-scaling-stroke"
              />
            ))}
            <polygon points={area('previous_revenue')} className="fill-(--app-text-muted) opacity-8" />
            <polygon points={area('revenue')} className="fill-(--app-primary) opacity-20" />
            <polyline
              points={line('previous_revenue')}
              className="fill-none stroke-(--app-text-muted) stroke-[1.5] opacity-70"
              strokeDasharray="5 4"
              vectorEffect="non-scaling-stroke"
            />
            <polyline
              points={line('revenue')}
              className="fill-none stroke-(--app-primary) stroke-[2.5]"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <ul className="absolute inset-0 flex">
            {days.map((day) => (
              <li
                key={day.date}
                tabIndex={0}
                aria-label={`${formatDay(day.date)}: ${formatPrice(day.revenue)}, ${labels.orders(day.orders)}. ${labels.previousPeriod}: ${formatPrice(day.previous_revenue)}`}
                className="group relative flex-1 outline-none"
              >
                <span className="absolute inset-y-0 left-1/2 hidden w-px bg-(--app-primary) opacity-50 group-hover:block group-focus-visible:block" />
                <span
                  className="absolute left-1/2 size-2.5 -translate-1/2 rounded-full border-2 border-(--app-bg-card) bg-(--app-primary) group-hover:size-3.5"
                  // eslint-disable-next-line no-restricted-syntax -- the position is the data
                  style={{ top: `${yOf(day.revenue)}%` }}
                />
                <span className="pointer-events-none absolute -top-3 left-1/2 z-10 hidden w-max -translate-x-1/2 -translate-y-full rounded-lg bg-(--app-text-strong) px-3 py-2 text-xs text-(--app-on-primary) shadow-lg group-hover:block group-focus-visible:block">
                  <strong className="block text-sm">{formatPrice(day.revenue)}</strong>
                  <span className="block">
                    {formatDay(day.date)} · {labels.orders(day.orders)}
                  </span>
                  <span className="block opacity-75">
                    {labels.previousPeriod}: {formatPrice(day.previous_revenue)}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div aria-hidden className="flex pt-2 pl-13 text-center text-xs text-(--app-text-muted)">
        {days.map((day, index) => (
          // With 14 days every second label is dropped to leave room.
          <span key={day.date} className={cn('flex-1', days.length > 7 && index % 2 ? 'invisible' : null)}>
            {formatDay(day.date)}
          </span>
        ))}
      </div>
    </figure>
  );
}
