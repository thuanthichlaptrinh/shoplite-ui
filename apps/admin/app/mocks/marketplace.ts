import { ApiError } from '@repo/api';
import { mockImages } from '@repo/mocks';
import { respondData, slugify } from '@repo/shared';
import dayjs from 'dayjs';
import type { TypeDashboard, TypePeriodTotals } from '@/types/type-dashboard';
import type { TypeProductApi } from '@/api/api-product';
import type { TypeProduct, TypeProductDetail, TypeProductPayload, TypeProductSummary } from '@/types/type-product';
import type { TypeShop, TypeShopListParams, TypeShopStatus, TypeShopSummary } from '@/types/type-shop';
import { countCategories, findBranchIds, findCategoryName } from './categories';

// Stands in for the shop, product and dashboard APIs of the admin (M3, M4). Reloading the page puts everything back.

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
    product_count: products.filter((product) => product.shop_id === shop.id).length,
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

// --- products ---------------------------------------------------------------

/** [picture, name, category, shop, price, hidden] */
const PRODUCT_SEEDS: [string, string, number, number, number, boolean?][] = [
  ['t-shirt', 'Áo thun cotton cổ tròn phối sọc unisex', 1, 1, 89000],
  ['mobile-phone', 'Điện thoại Lite X1 màn hình 6.5 inch', 2, 3, 4290000],
  ['laptop', 'Laptop văn phòng mỏng nhẹ 14 inch 1.3kg', 3, 3, 12490000],
  ['headphone', 'Tai nghe chụp tai không dây pin 40 giờ', 4, 12, 399000],
  ['watch', 'Đồng hồ đeo tay dây silicon chống nước', 5, 10, 289000],
  ['running-shoe', 'Giày thể thao đế êm chạy bộ hằng ngày', 6, 6, 320000],
  ['handbag', 'Túi xách tay công sở hai ngăn', 7, 11, 245000],
  ['cooking', 'Chảo chống dính đáy từ tay cầm cách nhiệt', 8, 5, 189000],
  ['couch-and-lamp', 'Ghế sofa hai chỗ kèm đèn cây', 9, 13, 3890000],
  ['lotion-bottle', 'Sữa dưỡng thể cấp ẩm hương hoa', 10, 9, 129000],
  ['teddy-bear', 'Gấu bông ôm ngủ lông mịn 40cm', 11, 8, 139000],
  ['books', 'Bộ ba sách tự học lập trình web', 12, 7, 285000],
  ['jeans', 'Quần jeans ống đứng co giãn nhẹ', 1, 2, 259000],
  ['camera', 'Máy ảnh du lịch ống kính zoom 24-70mm', 2, 3, 8990000],
  ['keyboard', 'Bàn phím không dây gõ êm pin 6 tháng', 3, 3, 349000],
  ['studio-microphone', 'Micro thu âm để bàn cắm USB', 4, 12, 590000],
  ['alarm-clock', 'Đồng hồ báo thức hai chuông để bàn', 5, 10, 119000],
  ['hiking-boot', 'Giày boot leo núi chống trượt cổ cao', 6, 6, 690000, true],
  ['backpack', 'Balo đi học nhiều ngăn chống thấm nước', 7, 11, 329000],
  ['teapot', 'Ấm trà gốm tráng men có lọc', 8, 5, 159000],
  ['bed', 'Giường ngủ đơn khung gỗ 1m2', 9, 4, 2690000],
  ['lipstick', 'Son môi lì mịn lâu trôi', 10, 14, 149000, true],
  ['baby-bottle', 'Bình sữa cổ rộng chống đầy hơi', 11, 1, 99000],
  ['notebook', 'Sổ tay bìa da ghi chép công việc A5', 12, 7, 49000],
  ['dress', 'Đầm hai dây xòe dáng dài đi tiệc', 1, 2, 219000],
  ['potted-plant', 'Cây cảnh để bàn chậu đất nung', 9, 4, 89000],
  ['high-heeled-shoe', 'Giày cao gót mũi nhọn 7cm đi làm', 6, 2, 279000],
  ['radio', 'Radio cổ điển có loa Bluetooth', 4, 14, 450000, true],
];

type StoredProduct = Omit<TypeProductDetail, 'category_name' | 'shop_name'>;

let products: StoredProduct[] = PRODUCT_SEEDS.map(([picture, name, category_id, shop_id, price, hidden], index) => ({
  id: index + 1,
  name,
  slug: slugify(name),
  description: `${name}.`,
  lock_version: 0,
  created_at: dayjs()
    .subtract(60 + index, 'day')
    .toISOString(),
  image_url: mockImages(picture)[0] ?? null,
  category_id,
  shop_id,
  price,
  stock: index % 9 === 4 ? 0 : 4 + Math.round(pseudo(index + 3) * 160),
  sold_count: 20 + Math.round(pseudo(index + 50) * 4200),
  is_hidden: hidden ?? false,
  updated_at: dayjs()
    .subtract(index * 9 + 1, 'hour')
    .toISOString(),
}));

let nextProductId = products.length + 1;

export const hasProducts = (categoryId: number): boolean =>
  products.some((product) => product.category_id === categoryId);

const toDetail = (product: StoredProduct): TypeProductDetail => ({
  ...product,
  category_name: findCategoryName(product.category_id) ?? '',
  shop_name: shops.find((shop) => shop.id === product.shop_id)?.name,
});

const toProduct: (product: StoredProduct) => TypeProduct = toDetail;

const invalid = (field: string, message_key: string) =>
  new ApiError(422, message_key.startsWith('business') ? 'BUSINESS_RULE_CONFLICT' : 'VALIDATION_FAILED', [
    { field, rule: message_key.split('.')[1]!, message_key, params: {} },
  ]);

function findProduct(id: number, lockVersion?: number): StoredProduct {
  const product = products.find((item) => item.id === id);
  if (!product) {
    throw notFound();
  }
  if (lockVersion !== undefined && product.lock_version !== lockVersion) {
    throw new ApiError(409, 'DB_OPTIMISTIC_LOCK_FAILED', [
      { field: 'lock_version', rule: 'optimistic_lock', message_key: 'optimistic_lock', params: {} },
    ]);
  }
  return product;
}

function assertProduct({ category_id, slug }: TypeProductPayload, id?: number): void {
  if (findCategoryName(category_id) === undefined) {
    throw invalid('category_id', 'business.category_not_found');
  }
  if (products.some((product) => product.slug === slug && product.id !== id)) {
    throw invalid('slug', 'validation.unique');
  }
}

/** Follows the rules of shoplite-api (PRD-01 to PRD-04). */
export const mockProductApi: TypeProductApi = {
  async list({ page, per_page, tab = 'all', keyword, category_id, shop_id }) {
    const needle = keyword?.toLowerCase();
    const branch = category_id === undefined ? null : findBranchIds(category_id);
    const found = products
      .map(toProduct)
      .filter(
        (product) =>
          (tab === 'all' || product.is_hidden === (tab === 'hidden')) &&
          (!branch || branch.includes(product.category_id)) &&
          (shop_id === undefined || product.shop_id === shop_id) &&
          (!needle || [product.name, product.shop_name].some((text) => text?.toLowerCase().includes(needle))),
      )
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
    return paginate(found, page, per_page);
  },

  async detail(id) {
    return respondData(toDetail(findProduct(id)));
  },

  async create(payload) {
    assertProduct(payload);
    const time = new Date().toISOString();
    const product: StoredProduct = {
      ...payload,
      id: nextProductId++,
      lock_version: 0,
      created_at: time,
      updated_at: time,
      image_url: null,
      sold_count: 0,
      is_hidden: false,
    };
    products = [product, ...products];
    return respondData(toDetail(product));
  },

  async update(id, { lock_version, ...payload }) {
    const product = findProduct(id, lock_version);
    assertProduct(payload, id);
    const next = { ...product, ...payload, lock_version: lock_version + 1, updated_at: new Date().toISOString() };
    products = products.map((item) => (item.id === id ? next : item));
    return respondData(toDetail(next));
  },

  async remove(id, lockVersion) {
    findProduct(id, lockVersion);
    products = products.filter((item) => item.id !== id);
  },
};

export function summarizeProducts(): TypeProductSummary {
  const visible = products.filter((product) => !product.is_hidden);
  return {
    all: products.length,
    visible: visible.length,
    hidden: products.length - visible.length,
    sold_out: visible.filter((product) => product.stock === 0).length,
  };
}

export function setProductHidden(id: number, isHidden: boolean): TypeProduct {
  const next = { ...findProduct(id), is_hidden: isHidden, updated_at: new Date().toISOString() };
  products = products.map((item) => (item.id === id ? next : item));
  return toProduct(next);
}

export const listShopNames = () => shops.map(({ id, name }) => ({ id, name }));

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
  const productCounts = summarizeProducts();
  const categoryCounts = countCategories();

  return {
    counts: {
      orders_to_confirm: 46,
      orders_shipping: 128,
      shops_active: shopCounts.ACTIVE,
      shops_suspended: shopCounts.SUSPENDED,
      products_visible: productCounts.visible,
      products_hidden: productCounts.hidden,
      categories_root: categoryCounts.root,
      categories_child: categoryCounts.child,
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
