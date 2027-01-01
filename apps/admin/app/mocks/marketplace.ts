import { ApiError } from '@repo/api';
import dayjs from 'dayjs';
import type { TypeDashboard, TypePeriodTotals } from '@/types/type-dashboard';
import type { TypeShop, TypeShopListParams, TypeShopStatus, TypeShopSummary } from '@/types/type-shop';

// Stands in for the shop and dashboard APIs of the admin (M3, M4). Reloading the page puts everything back.

const NEW_SHOP_DAYS = 7;
const SHOPS_SHOWN = 12;
/** The shops that start out suspended stopped selling this many days ago. */
const SUSPENDED_DAYS = 10;

/** Made-up numbers from 0 to 1 that stay the same on every load. */
const pseudo = (seed: number): number => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

const notFound = () => new ApiError(404, 'NOT_FOUND');

function paginate<T>(rows: T[], page: number, per_page: number) {
  return {
    data: rows.slice((page - 1) * per_page, page * per_page),
    meta: { total: rows.length, page, per_page, total_pages: Math.ceil(rows.length / per_page) },
  };
}

// --- shops ------------------------------------------------------------------

/** [name, location, days since it opened, suspended] */
const SHOP_SEEDS: [string, string, number, boolean?][] = [
  ['Tiệm Nhà Mây', 'Hà Nội', 240],
  ['Góc Phố Store', 'TP. Hồ Chí Minh', 410],
  ['Lite Digital', 'Đà Nẵng', 185],
  ['Xưởng Mộc An', 'Cần Thơ', 96],
  ['Bếp Của Mẹ', 'Hà Nội', 150],
  ['Giày Xinh 88', 'TP. Hồ Chí Minh', 72, true],
  ['Nhà Sách Góc Nhỏ', 'Huế', 320],
  ['Thế Giới Gấu Bông', 'Hải Phòng', 5],
  ['Mỹ Phẩm Lá Xanh', 'TP. Hồ Chí Minh', 58],
  ['Đồng Hồ Thời Gian', 'Hà Nội', 2],
  ['Balo Túi Xách Lam', 'Đà Nẵng', 31],
  ['Âm Thanh Số', 'Hà Nội', 6],
  ['Nội Thất Tối Giản', 'TP. Hồ Chí Minh', 133],
  ['Shop Giá Sốc', 'Hải Phòng', 44, true],
];

type StoredShop = { id: number; name: string; location: string; status: TypeShopStatus; created_at: string };

let shops: StoredShop[] = SHOP_SEEDS.map(([name, location, age, suspended], index) => ({
  id: index + 1,
  name,
  location,
  status: suspended ? 'SUSPENDED' : 'ACTIVE',
  created_at: dayjs().subtract(age, 'day').subtract(index, 'hour').toISOString(),
}));

/** Share of the marketplace's sales. Bigger for the first shops, and a little different every day. */
function shopSales(shopId: number, daysAgo: number): { orders: number; revenue: number } {
  const shop = shops.find((item) => item.id === shopId)!;
  const isOpen = dayjs().diff(shop.created_at, 'day') >= daysAgo;
  const wasSuspended = SHOP_SEEDS[shopId - 1]![3] === true && daysAgo < SUSPENDED_DAYS;
  if (!isOpen || wasSuspended) {
    return { orders: 0, revenue: 0 };
  }
  const orders = Math.round((16 - shopId) * (0.35 + pseudo(shopId * 31 + daysAgo) * 0.9));
  return { orders, revenue: orders * Math.round(180 + pseudo(shopId * 7) * 420) * 1000 };
}

/** Totals of a shop from `from` to `to` days ago, `to` not included. */
function sumSales(shopId: number, from: number, to: number) {
  let orders = 0;
  let revenue = 0;
  for (let day = from; day < to; day += 1) {
    const sales = shopSales(shopId, day);
    orders += sales.orders;
    revenue += sales.revenue;
  }
  return { orders, revenue };
}

function toShop(shop: StoredShop): TypeShop {
  const sales = sumSales(shop.id, 0, 30);
  return {
    ...shop,
    owner_email: `shop${shop.id}@example.test`,
    product_count: PRODUCT_COUNTS[shop.id - 1] ?? 0,
    order_count: sales.orders,
    revenue: sales.revenue,
  };
}

export function listShops({ page, per_page, status, keyword }: TypeShopListParams) {
  const needle = keyword?.toLowerCase();
  const found = shops
    .filter((shop) => (!status || shop.status === status) && (!needle || shop.name.toLowerCase().includes(needle)))
    .map(toShop)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  return paginate(found, page, per_page);
}

export function summarizeShops(): TypeShopSummary {
  const count = (status: TypeShopStatus) => shops.filter((shop) => shop.status === status).length;
  return {
    total: shops.length,
    ACTIVE: count('ACTIVE'),
    SUSPENDED: count('SUSPENDED'),
    revenue: shops.reduce((sum, shop) => sum + sumSales(shop.id, 0, 30).revenue, 0),
  };
}

export function setShopStatus(id: number, status: TypeShopStatus): TypeShop {
  const shop = shops.find((item) => item.id === id);
  if (!shop) {
    throw notFound();
  }
  if (shop.status === status) {
    throw new ApiError(409, 'INVALID_STATE_TRANSITION');
  }
  const next = { ...shop, status };
  shops = shops.map((item) => (item.id === id ? next : item));
  return toShop(next);
}

export const listShopNames = () => shops.map(({ id, name }) => ({ id, name }));

// --- products and categories ---------------------------------------------

/** How many products each shop has, in the order of SHOP_SEEDS. */
const PRODUCT_COUNTS = [3, 3, 4, 3, 2, 2, 2, 1, 1, 2, 2, 2, 1, 2];
const HIDDEN_PRODUCTS = 3;
const CATEGORIES = { root: 12, child: 3 };

// --- dashboard --------------------------------------------------------------

function daySales(daysAgo: number) {
  return shops.reduce(
    (sum, shop) => {
      const sales = shopSales(shop.id, daysAgo);
      return { orders: sum.orders + sales.orders, revenue: sum.revenue + sales.revenue };
    },
    { orders: 0, revenue: 0 },
  );
}

function periodTotals(from: number, to: number): TypePeriodTotals {
  const days = Array.from({ length: to - from }, (_, index) => from + index);
  const orders = days.reduce((sum, day) => sum + daySales(day).orders, 0);
  const cancelled = days.reduce((sum, day) => sum + Math.round(3 + pseudo(day + 200) * 9), 0);
  return {
    revenue: days.reduce((sum, day) => sum + daySales(day).revenue, 0),
    orders,
    new_buyers: days.reduce((sum, day) => sum + Math.round(18 + pseudo(day + 400) * 30), 0),
    cancel_rate: (cancelled / (orders + cancelled)) * 100,
  };
}

export function buildDashboard(dayCount: number): TypeDashboard {
  const shopCounts = summarizeShops();
  const productCount = PRODUCT_COUNTS.reduce((sum, count) => sum + count, 0);

  return {
    counts: {
      orders_to_confirm: 46,
      orders_shipping: 128,
      shops_active: shopCounts.ACTIVE,
      shops_suspended: shopCounts.SUSPENDED,
      products_visible: productCount - HIDDEN_PRODUCTS,
      products_hidden: HIDDEN_PRODUCTS,
      categories_root: CATEGORIES.root,
      categories_child: CATEGORIES.child,
    },
    new_shops: shops.filter((shop) => dayjs().diff(shop.created_at, 'day') < NEW_SHOP_DAYS).length,
    days: Array.from({ length: dayCount }, (_, index) => {
      const daysAgo = dayCount - 1 - index;
      const today = daySales(daysAgo);
      return {
        date: dayjs().subtract(daysAgo, 'day').format('YYYY-MM-DD'),
        revenue: today.revenue,
        previous_revenue: daySales(daysAgo + dayCount).revenue,
        orders: today.orders,
      };
    }),
    current: periodTotals(0, dayCount),
    previous: periodTotals(dayCount, dayCount * 2),
    shops: shops
      .map((shop) => {
        const current = sumSales(shop.id, 0, dayCount);
        const previous = sumSales(shop.id, dayCount, dayCount * 2);
        return {
          id: shop.id,
          name: shop.name,
          location: shop.location,
          status: shop.status,
          orders: current.orders,
          previous_orders: previous.orders,
          revenue: current.revenue,
          previous_revenue: previous.revenue,
        };
      })
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, SHOPS_SHOWN),
  };
}
