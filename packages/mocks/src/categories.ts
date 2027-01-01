const SEEDS = [
  ['Thời trang', 'Fashion'],
  ['Điện thoại, máy ảnh', 'Phones & cameras'],
  ['Máy tính', 'Computers'],
  ['Âm thanh', 'Audio'],
  ['Đồng hồ', 'Watches & clocks'],
  ['Giày dép', 'Shoes'],
  ['Túi ví', 'Bags'],
  ['Nhà bếp', 'Kitchen'],
  ['Nhà cửa', 'Home'],
  ['Làm đẹp', 'Beauty'],
  ['Mẹ và bé', 'Mother & baby'],
  ['Nhà sách', 'Books'],
] as const;

/** Categories belong to the platform, so the API will return them in the reader's language. */
export const MOCK_CATEGORIES = SEEDS.map(([vi, en], index) => ({
  id: index + 1,
  name: { vi, en },
}));
