import dayjs from 'dayjs';
import { LOW_STOCK, totalStock } from '@/lib/product-status';
import type { TypeDashboard, TypePeriodTotals, TypeProductPerformance } from '@/types/type-dashboard';
import { db } from './db';
import { countOrders } from './orders';
import { countProducts } from './products';

const LOW_STOCK_SHOWN = 6;

type Orders = typeof db.orders;

const isCounted = (order: Orders[number]) => order.status !== 'CANCELLED' && order.status !== 'PENDING_PAYMENT';
const revenueOf = (orders: Orders) => orders.reduce((sum, order) => sum + order.total, 0);

function ordersBetween(from: dayjs.Dayjs, to: dayjs.Dayjs): Orders {
  return db.orders.filter((order) => {
    const created = dayjs(order.created_at);
    return !created.isBefore(from) && created.isBefore(to);
  });
}

function totals(orders: Orders): TypePeriodTotals {
  const counted = orders.filter(isCounted);
  const cancelled = orders.filter((order) => order.status === 'CANCELLED').length;
  return {
    revenue: revenueOf(counted),
    orders: counted.length,
    items: counted.flatMap((order) => order.items).reduce((sum, item) => sum + item.quantity, 0),
    cancel_rate: orders.length > 0 ? (cancelled / orders.length) * 100 : null,
  };
}

function performance(current: Orders, previous: Orders): TypeProductPerformance[] {
  const rows = new Map<number, TypeProductPerformance>();
  for (const item of current.filter(isCounted).flatMap((order) => order.items)) {
    const product = db.products.find((other) => other.id === item.product_id);
    const row = rows.get(item.product_id) ?? {
      id: item.product_id,
      name: item.product_name,
      image_url: item.image_url,
      quantity: 0,
      previous_quantity: 0,
      revenue: 0,
      previous_revenue: 0,
      stock: product ? totalStock(product) : null,
    };
    row.quantity += item.quantity;
    row.revenue += item.quantity * item.unit_price;
    rows.set(item.product_id, row);
  }
  for (const item of previous.filter(isCounted).flatMap((order) => order.items)) {
    const row = rows.get(item.product_id);
    if (row) {
      row.previous_quantity += item.quantity;
      row.previous_revenue += item.quantity * item.unit_price;
    }
  }
  return [...rows.values()].sort((a, b) => b.revenue - a.revenue);
}

export function buildDashboard(dayCount: number): TypeDashboard {
  const tomorrow = dayjs().startOf('day').add(1, 'day');
  const start = tomorrow.subtract(dayCount, 'day');
  const previousStart = start.subtract(dayCount, 'day');
  const current = ordersBetween(start, tomorrow);
  const previous = ordersBetween(previousStart, start);
  const onDay = (date: dayjs.Dayjs) => ordersBetween(date, date.add(1, 'day')).filter(isCounted);
  const productCounts = countProducts();

  return {
    order_counts: countOrders(),
    sold_out_products: productCounts.sold_out,
    draft_products: productCounts.draft,
    days: Array.from({ length: dayCount }, (_, index) => {
      const orders = onDay(start.add(index, 'day'));
      return {
        date: start.add(index, 'day').format('YYYY-MM-DD'),
        revenue: revenueOf(orders),
        previous_revenue: revenueOf(onDay(previousStart.add(index, 'day'))),
        orders: orders.length,
      };
    }),
    current: totals(current),
    previous: totals(previous),
    products: performance(current, previous),
    low_stock: db.products
      .filter((product) => product.status === 'PUBLISHED' && !product.is_hidden)
      .flatMap((product) =>
        product.variants
          .filter((variant) => variant.is_active && variant.stock <= LOW_STOCK)
          .map((variant) => ({
            product_id: product.id,
            product_name: product.name,
            variant_name: variant.name,
            image_url: product.images[0] ?? null,
            stock: variant.stock,
          })),
      )
      .sort((a, b) => a.stock - b.stock)
      .slice(0, LOW_STOCK_SHOWN),
  };
}
