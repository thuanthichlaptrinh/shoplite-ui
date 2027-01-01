import { getLocale, slugify } from '@repo/shared';
import { MOCK_CATEGORIES as CATEGORIES, mockImages } from '@repo/mocks';
import type { TypeCategory, TypeProductDetail, TypeShop } from '@/types/type-product';

type Seed = {
  optionName: string;
  options: string[];
  material: string;
  /** [picture, name, lowest price, discount percent] */
  products: [string, string, number, number][];
};

/** In the order of MOCK_CATEGORIES. Product texts are written by sellers, so they are not translated. */
const SEEDS: Seed[] = [
  {
    optionName: 'Kích cỡ',
    options: ['S', 'M', 'L', 'XL'],
    material: 'Cotton',
    products: [
      ['t-shirt', 'Áo thun cotton cổ tròn phối sọc unisex', 89000, 40],
      ['jeans', 'Quần jeans ống đứng co giãn nhẹ', 259000, 25],
      ['dress', 'Đầm hai dây xòe dáng dài đi tiệc', 219000, 35],
    ],
  },
  {
    optionName: 'Bộ nhớ',
    options: ['128GB', '256GB'],
    material: 'Khung nhôm, mặt kính',
    products: [
      ['mobile-phone', 'Điện thoại Lite X1 màn hình 6.5 inch', 4290000, 12],
      ['camera', 'Máy ảnh du lịch ống kính zoom 24-70mm', 8990000, 8],
      ['mobile-phone', 'Điện thoại Lite Mini pin 5000mAh', 2590000, 20],
    ],
  },
  {
    optionName: 'Phiên bản',
    options: ['Tiêu chuẩn', 'Cao cấp'],
    material: 'Vỏ nhôm',
    products: [
      ['laptop', 'Laptop văn phòng mỏng nhẹ 14 inch 1.3kg', 12490000, 10],
      ['desktop-computer', 'Màn hình máy tính 24 inch kèm bàn phím', 3290000, 15],
      ['keyboard', 'Bàn phím không dây gõ êm pin 6 tháng', 349000, 30],
    ],
  },
  {
    optionName: 'Bảo hành',
    options: ['6 tháng', '12 tháng'],
    material: 'Nhựa ABS, đệm da mềm',
    products: [
      ['headphone', 'Tai nghe chụp tai không dây pin 40 giờ', 399000, 35],
      ['studio-microphone', 'Micro thu âm để bàn cắm USB', 590000, 22],
      ['radio', 'Radio cổ điển có loa Bluetooth', 450000, 18],
    ],
  },
  {
    optionName: 'Bảo hành',
    options: ['6 tháng', '12 tháng'],
    material: 'Thép không gỉ',
    products: [
      ['watch', 'Đồng hồ đeo tay dây silicon chống nước', 289000, 30],
      ['alarm-clock', 'Đồng hồ báo thức hai chuông để bàn', 119000, 38],
      ['mantelpiece-clock', 'Đồng hồ gỗ để kệ phong cách cổ điển', 549000, 16],
    ],
  },
  {
    optionName: 'Kích cỡ',
    options: ['38', '39', '40', '41', '42'],
    material: 'Vải lưới, đế cao su',
    products: [
      ['running-shoe', 'Giày thể thao đế êm chạy bộ hằng ngày', 320000, 33],
      ['hiking-boot', 'Giày boot leo núi chống trượt cổ cao', 690000, 24],
      ['high-heeled-shoe', 'Giày cao gót mũi nhọn 7cm đi làm', 279000, 42],
    ],
  },
  {
    optionName: 'Kích cỡ',
    options: ['Nhỏ', 'Vừa', 'Lớn'],
    material: 'Da tổng hợp',
    products: [
      ['handbag', 'Túi xách tay công sở hai ngăn', 245000, 37],
      ['backpack', 'Balo đi học nhiều ngăn chống thấm nước', 329000, 28],
      ['clutch-bag', 'Ví cầm tay mini khóa kéo', 139000, 48],
    ],
  },
  {
    optionName: 'Kích cỡ',
    options: ['Nhỏ', 'Vừa', 'Lớn'],
    material: 'Nhôm phủ chống dính, gốm',
    products: [
      ['cooking', 'Chảo chống dính đáy từ tay cầm cách nhiệt', 189000, 32],
      ['teapot', 'Ấm trà gốm tráng men có lọc', 159000, 20],
      ['bowl-with-spoon', 'Bộ bát sâu lòng kèm thìa', 99000, 36],
    ],
  },
  {
    optionName: 'Phiên bản',
    options: ['Tiêu chuẩn', 'Cao cấp'],
    material: 'Gỗ tự nhiên, vải bố',
    products: [
      ['couch-and-lamp', 'Ghế sofa hai chỗ kèm đèn cây', 3890000, 21],
      ['bed', 'Giường ngủ đơn khung gỗ 1m2', 2690000, 15],
      ['potted-plant', 'Cây cảnh để bàn chậu đất nung', 89000, 44],
    ],
  },
  {
    optionName: 'Loại',
    options: ['Một món', 'Bộ hai món'],
    material: 'Chiết xuất thực vật',
    products: [
      ['lotion-bottle', 'Sữa dưỡng thể cấp ẩm hương hoa', 129000, 29],
      ['lipstick', 'Son môi lì mịn lâu trôi', 149000, 40],
      ['soap', 'Xà phòng thủ công dịu nhẹ', 45000, 31],
    ],
  },
  {
    optionName: 'Loại',
    options: ['Một món', 'Bộ hai món'],
    material: 'An toàn cho bé',
    products: [
      ['teddy-bear', 'Gấu bông ôm ngủ lông mịn 40cm', 139000, 34],
      ['baby-bottle', 'Bình sữa cổ rộng chống đầy hơi', 99000, 25],
      ['yo-yo', 'Yo-yo đồ chơi vòng bi kim loại', 59000, 50],
    ],
  },
  {
    optionName: 'Phiên bản',
    options: ['Bìa mềm', 'Bìa cứng'],
    material: 'Giấy chống lóa',
    products: [
      ['books', 'Bộ ba sách tự học lập trình web', 285000, 20],
      ['notebook', 'Sổ tay bìa da ghi chép công việc A5', 49000, 30],
      ['pencil', 'Bút chì gỗ 2B hộp 12 cây', 35000, 25],
    ],
  },
];

const SHOPS: TypeShop[] = [
  { id: 1, name: 'Tiệm Nhà Mây', location: 'Hà Nội', rating: 4.9, product_count: 128, follower_count: 15400 },
  { id: 2, name: 'Góc Phố Store', location: 'TP. Hồ Chí Minh', rating: 4.8, product_count: 342, follower_count: 48200 },
  { id: 3, name: 'Lite Digital', location: 'Đà Nẵng', rating: 4.7, product_count: 86, follower_count: 9800 },
  { id: 4, name: 'Xưởng Mộc An', location: 'Cần Thơ', rating: 4.9, product_count: 54, follower_count: 3100 },
];

export const listCategories = (): TypeCategory[] =>
  CATEGORIES.map(({ id, name, image_url }) => ({
    id,
    name: name[getLocale()],
    slug: slugify(name.vi),
    image_url,
    children: [],
  }));

/** Made-up numbers that stay the same on every load. */
function pseudo(id: number, max: number): number {
  return (id * 7919 + 104729) % max;
}

/** Two products show what a missing link and a dead link look like. */
const NO_LINK_ID = 35;
const DEAD_LINK_ID = 36;

// Interleaved, so neighbouring cards come from different categories.
export const MOCK_PRODUCTS: TypeProductDetail[] = [0, 1, 2].flatMap((round) =>
  SEEDS.map((seed, index) => {
    const id = round * SEEDS.length + index + 1;
    const [picture, name, price, discount] = seed.products[round]!;
    const shop = SHOPS[pseudo(id, SHOPS.length)]!;
    const category = CATEGORIES[index]!;
    const images = id === NO_LINK_ID ? [] : id === DEAD_LINK_ID ? ['/images/missing.webp'] : mockImages(picture);
    const imageUrl = images[0] ?? null;
    const isSize = seed.optionName === 'Kích cỡ';

    return {
      id,
      name,
      image_url: imageUrl,
      images,
      price,
      original_price: Math.round(price / (1 - discount / 100) / 1000) * 1000,
      rating: 4 + pseudo(id, 10) / 10,
      review_count: 20 + pseudo(id, 900),
      sold_count: 40 + pseudo(id, 23) * 870,
      category_id: category.id,
      shop_location: shop.location,
      shop,
      option_name: seed.optionName,
      variants: seed.options.map((option, position) => ({
        id: id * 100 + position,
        name: option,
        // Sizes cost the same, better versions cost more.
        price: isSize ? price : Math.round((price * (1 + position * 0.25)) / 1000) * 1000,
        // The last option of every fifth product is sold out, to show that state.
        stock: id % 5 === 0 && position === seed.options.length - 1 ? 0 : 3 + pseudo(id + position, 120),
        image_url: imageUrl,
      })),
      attributes: [
        { name: 'Chất liệu', value: seed.material },
        { name: 'Xuất xứ', value: 'Việt Nam' },
        { name: 'Gửi từ', value: shop.location },
      ],
      description: `${name}.\n\n• Chất liệu: ${seed.material}\n• Lựa chọn: ${seed.options.join(', ')}\n• Đóng gói cẩn thận, kiểm tra hàng trước khi gửi\n\nĐây là dữ liệu mẫu của dự án học tập, không phải sản phẩm bán thật.`,
    };
  }),
);
