export const SHOP_FIELDS = ['name', 'description', 'location'] as const;
export const SHOP_NAME_MAX_LENGTH = 100;
export const SHOP_DESCRIPTION_MAX_LENGTH = 500;
export const SHOP_LOCATION_OPTIONS = ['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Hải Phòng', 'Cần Thơ', 'Huế'].map(
  (value) => ({
    value,
    label: value,
  }),
);
