import { mockIcon } from './mock-image';

const SEEDS = [
  ['Thời trang', 'Fashion', 't-shirt'],
  ['Điện thoại, máy ảnh', 'Phones & cameras', 'mobile-phone'],
  ['Máy tính', 'Computers', 'laptop'],
  ['Âm thanh', 'Audio', 'headphone'],
  ['Đồng hồ', 'Watches & clocks', 'watch'],
  ['Giày dép', 'Shoes', 'running-shoe'],
  ['Túi ví', 'Bags', 'handbag'],
  ['Nhà bếp', 'Kitchen', 'cooking'],
  ['Nhà cửa', 'Home', 'couch-and-lamp'],
  ['Làm đẹp', 'Beauty', 'lotion-bottle'],
  ['Mẹ và bé', 'Mother & baby', 'teddy-bear'],
  ['Nhà sách', 'Books', 'books'],
] as const;

/** Categories belong to the platform, so the API will return them in the reader's language. */
export const MOCK_CATEGORIES = SEEDS.map(([vi, en, drawing], index) => ({
  id: index + 1,
  name: { vi, en },
  image_url: mockIcon(drawing),
}));
