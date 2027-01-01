import { MOCK_CATEGORIES, mockImages } from '@repo/mocks';
import { getLocale } from '@repo/shared';
import dayjs from 'dayjs';
import type { TypeOrder, TypeOrderHistory, TypeOrderStatus } from '@/types/type-order';
import type { TypeCategory, TypeProduct } from '@/types/type-product';
import type { TypeShop } from '@/types/type-shop';

// An in-memory stand-in for the seller API. Reloading the page puts everything back.

export const listCategories = (): TypeCategory[] =>
  MOCK_CATEGORIES.map(({ id, name }) => ({ id, name: name[getLocale()] }));

type ProductSeed = [
  picture: string,
  categoryId: number,
  name: string,
  optionName: string,
  /** [name, price, stock] */
  variants: [string, number, number][],
  state?: 'draft' | 'hidden',
];

const PRODUCT_SEEDS: ProductSeed[] = [
  [
    't-shirt',
    1,
    'Áo thun cotton cổ tròn phối sọc unisex',
    'Kích cỡ',
    [
      ['S', 89000, 120],
      ['M', 89000, 64],
      ['L', 89000, 4],
    ],
  ],
  [
    'handbag',
    7,
    'Túi xách tay công sở hai ngăn',
    'Kích cỡ',
    [
      ['Nhỏ', 245000, 18],
      ['Vừa', 245000, 0],
      ['Lớn', 285000, 9],
    ],
  ],
  [
    'headphone',
    4,
    'Tai nghe chụp tai không dây pin 40 giờ',
    'Bảo hành',
    [
      ['6 tháng', 399000, 35],
      ['12 tháng', 459000, 3],
    ],
  ],
  [
    'couch-and-lamp',
    9,
    'Ghế sofa hai chỗ kèm đèn cây',
    'Phiên bản',
    [
      ['Tiêu chuẩn', 3890000, 8],
      ['Cao cấp', 4890000, 5],
    ],
  ],
  [
    'running-shoe',
    6,
    'Giày thể thao đế êm chạy bộ hằng ngày',
    'Kích cỡ',
    [
      ['39', 320000, 8],
      ['40', 320000, 12],
      ['41', 320000, 2],
      ['42', 330000, 10],
    ],
  ],
  [
    'alarm-clock',
    5,
    'Đồng hồ báo thức hai chuông để bàn',
    'Bảo hành',
    [
      ['6 tháng', 119000, 0],
      ['12 tháng', 139000, 0],
    ],
  ],
  [
    'teddy-bear',
    11,
    'Gấu bông ôm ngủ lông mịn 40cm',
    'Loại',
    [
      ['Một món', 139000, 26],
      ['Bộ hai món', 259000, 31],
    ],
  ],
  [
    'lotion-bottle',
    10,
    'Sữa dưỡng thể cấp ẩm hương hoa',
    'Dung tích',
    [
      ['200ml', 129000, 80],
      ['400ml', 199000, 41],
    ],
  ],
  [
    'cooking',
    8,
    'Chảo chống dính đáy từ tay cầm cách nhiệt',
    'Kích cỡ',
    [
      ['20cm', 189000, 14],
      ['24cm', 219000, 11],
      ['28cm', 259000, 5],
    ],
  ],
  ['notebook', 12, 'Sổ tay bìa da ghi chép công việc A5', '', [['Mặc định', 49000, 150]]],
  [
    'mobile-phone',
    2,
    'Điện thoại Lite Mini pin 5000mAh',
    'Bộ nhớ',
    [
      ['128GB', 2590000, 6],
      ['256GB', 3090000, 7],
    ],
  ],
  [
    'laptop',
    3,
    'Laptop văn phòng mỏng nhẹ 14 inch 1.3kg',
    'Cấu hình',
    [
      ['8GB/256GB', 12490000, 5],
      ['16GB/512GB', 14990000, 4],
    ],
    'draft',
  ],
  [
    'dress',
    1,
    'Đầm hai dây xòe dáng dài đi tiệc',
    'Kích cỡ',
    [
      ['S', 219000, 40],
      ['M', 219000, 33],
    ],
    'draft',
  ],
  [
    'backpack',
    7,
    'Balo đi học nhiều ngăn chống thấm nước',
    'Kích cỡ',
    [
      ['Vừa', 329000, 21],
      ['Lớn', 369000, 17],
    ],
    'hidden',
  ],
];

function seedProduct(
  [picture, categoryId, name, optionName, variants, state]: ProductSeed,
  index: number,
): TypeProduct {
  const id = index + 1;
  return {
    id,
    name,
    category_id: categoryId,
    description: `${name}.\n\n• Hàng có sẵn, gửi trong 24 giờ\n• Đổi trả trong 7 ngày nếu lỗi`,
    status: state === 'draft' ? 'DRAFT' : 'PUBLISHED',
    is_hidden: state === 'hidden',
    images: mockImages(picture),
    option_name: optionName,
    variants: variants.map(([variantName, price, stock], position) => ({
      id: id * 100 + position,
      name: variantName,
      sku: `${picture.toUpperCase().slice(0, 3)}${String(id).padStart(2, '0')}-${position + 1}`,
      price,
      stock,
      is_active: true,
      is_sold: false,
    })),
    sold_count: 0,
    lock_version: 0,
    updated_at: dayjs()
      .subtract(index * 7, 'hour')
      .toISOString(),
  };
}

const BUYERS = [
  ['Người mua mẫu 1', '12 Đường Mẫu, Phường 1, Quận 3, TP. Hồ Chí Minh'],
  ['Người mua mẫu 2', '48 Ngõ Mẫu, Phường Trung Hòa, Cầu Giấy, Hà Nội'],
  ['Người mua mẫu 3', '7 Đường Ví Dụ, Phường Hải Châu 1, Hải Châu, Đà Nẵng'],
  ['Người mua mẫu 4', '205 Đường Mẫu, Phường An Khánh, Ninh Kiều, Cần Thơ'],
  ['Người mua mẫu 5', '31 Hẻm Mẫu, Phường 12, Bình Thạnh, TP. Hồ Chí Minh'],
] as const;

const FLOW: TypeOrderStatus[] = ['PENDING_CONFIRMATION', 'PROCESSING', 'SHIPPING', 'DELIVERED'];
const ACTOR: Partial<Record<TypeOrderStatus, TypeOrderHistory['actor']>> = {
  PROCESSING: 'SELLER',
  SHIPPING: 'SELLER',
};

/** Recent orders are still open, older ones are finished. */
function seedStatus(index: number): TypeOrderStatus {
  if (index === 3) {
    return 'PENDING_PAYMENT';
  }
  if (index % 9 === 8) {
    return 'CANCELLED';
  }
  return index < 7 ? 'PENDING_CONFIRMATION' : index < 12 ? 'PROCESSING' : index < 19 ? 'SHIPPING' : 'DELIVERED';
}

function seedOrder(index: number, products: TypeProduct[]): Omit<TypeOrder, 'available_actions'> {
  const id = 1000 - index;
  const status = seedStatus(index);
  const created = dayjs().subtract(index * 8 + ((index * 5) % 7), 'hour');
  const [buyerName, address] = BUYERS[(index * 3) % BUYERS.length]!;
  const published = products.filter((product) => product.status === 'PUBLISHED' && !product.is_hidden);

  const items = [0, 1, 2].slice(0, 1 + (index % 3)).map((position) => {
    const product = published[(index * 5 + position * 3) % published.length]!;
    const variant = product.variants[(index + position) % product.variants.length]!;
    return {
      id: id * 10 + position,
      product_id: product.id,
      variant_id: variant.id,
      product_name: product.name,
      variant_name: variant.name,
      image_url: product.images[0] ?? null,
      unit_price: variant.price,
      quantity: 1 + ((index + position) % 2),
    };
  });

  const steps: TypeOrderStatus[] =
    status === 'PENDING_PAYMENT'
      ? [status]
      : status === 'CANCELLED'
        ? ['PENDING_CONFIRMATION', 'CANCELLED']
        : FLOW.slice(0, FLOW.indexOf(status) + 1);
  const cancelReason = status === 'CANCELLED' ? 'Người mua đổi ý' : null;

  return {
    id,
    code: `SL${created.format('YYMMDD')}${id}`,
    status,
    payment_method: index % 4 === 3 ? 'ONLINE' : 'COD',
    buyer_name: buyerName,
    recipient_name: buyerName,
    phone: `0900 000 00${index % 10}`,
    address,
    note: index % 5 === 0 ? 'Giao giờ hành chính, gọi trước khi giao.' : '',
    items,
    total: items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0),
    cancel_reason: cancelReason,
    history: steps.map((step, position) => ({
      id: id * 10 + position,
      to_status: step,
      actor: ACTOR[step] ?? 'BUYER',
      reason: step === 'CANCELLED' ? cancelReason : null,
      created_at: created.add(position * 50, 'minute').toISOString(),
    })),
    created_at: created.toISOString(),
  };
}

const products = PRODUCT_SEEDS.map(seedProduct);
const orders = Array.from({ length: 42 }, (_, index) => seedOrder(index, products));

for (const order of orders) {
  for (const item of order.items) {
    const product = products.find((other) => other.id === item.product_id)!;
    product.variants.find((variant) => variant.id === item.variant_id)!.is_sold = true;
    if (order.status === 'DELIVERED') {
      product.sold_count += item.quantity;
    }
  }
}

export const SAMPLE_SHOP: TypeShop = {
  id: 1,
  name: 'Tiệm Nhà Mây',
  description: 'Đồ dùng hằng ngày, phụ kiện và quà tặng. Gửi hàng trong 24 giờ.',
  location: 'Hà Nội',
  status: 'ACTIVE',
  lock_version: 0,
  created_at: dayjs().subtract(8, 'month').toISOString(),
};

export const db = {
  shop: null as TypeShop | null,
  products,
  orders,
  nextId: 5000,
};

/** Signs in as an owner with a shop full of data, or as someone who has not opened one. */
export function startMockSession(hasShop: boolean): void {
  db.shop = hasShop ? { ...SAMPLE_SHOP } : null;
  db.products = hasShop ? products : [];
  db.orders = hasShop ? orders : [];
}
