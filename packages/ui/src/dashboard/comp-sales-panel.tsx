import { formatPrice, percentChange } from '@repo/shared';
import type { ReactNode } from 'react';
import { CompCard } from '../layout/comp-card';
import { CompChange } from './comp-change';
import { CompSalesChart, type SalesChartLabels, type SalesDay } from './comp-sales-chart';

export type SalesMetric = { label: string; value: string; change: ReactNode };

type CompSalesPanelProps = {
  title: string;
  hint: string;
  revenue: number;
  previousRevenue: number;
  days: SalesDay[];
  /** Four figures, shown two by two. */
  metrics: SalesMetric[];
  labels: SalesChartLabels & { compared: string; noPrevious: string };
};

export function CompSalesPanel(props: CompSalesPanelProps) {
  const { title, hint, revenue, previousRevenue, days, metrics, labels } = props;

  return (
    <CompCard>
      <div className="grid gap-x-12 gap-y-8 xl:grid-cols-[1fr_24rem]">
        <div className="min-w-0">
          <h2 className="text-(--app-text-muted)">{title}</h2>
          <p className="flex flex-wrap items-center gap-x-4 pt-1">
            <span className="text-3xl font-bold">{formatPrice(revenue)}</span>
            <span className="flex items-center gap-1.5 text-sm text-(--app-text-muted)">
              <CompChange value={percentChange(revenue, previousRevenue)} />
              {previousRevenue > 0 ? labels.compared : labels.noPrevious}
            </span>
          </p>
          <p className="pt-1 pb-5 text-xs text-(--app-text-muted)">{hint}</p>
          <CompSalesChart days={days} labels={labels} />
        </div>
        <dl className="grid grid-cols-2 content-center gap-x-6">
          {metrics.map((metric) => (
            <div key={metric.label} className="border-(--app-border) py-5 nth-[n+3]:border-t">
              <dt className="text-sm text-(--app-text-muted)">{metric.label}</dt>
              <dd className="pt-1 text-xl font-bold">{metric.value}</dd>
              <dd className="pt-1 text-xs text-(--app-text-muted)">
                {metric.change} {labels.compared}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </CompCard>
  );
}
