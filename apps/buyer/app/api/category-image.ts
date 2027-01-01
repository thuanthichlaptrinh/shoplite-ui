import { MOCK_CATEGORIES, mockIcon } from '@repo/mocks';
import { slugify } from '@repo/shared';

/** Categories have no picture in the database yet, so ShopLite's own drawings are matched by slug. */
const IMAGES: Record<string, string> = {
  ...Object.fromEntries(MOCK_CATEGORIES.map(({ name, image_url }) => [slugify(name.vi), image_url])),
  'dien-tu': mockIcon('headphone'),
  'dien-thoai': mockIcon('mobile-phone'),
  laptop: mockIcon('laptop'),
  ao: mockIcon('t-shirt'),
  giay: mockIcon('running-shoe'),
};

/** null shows the "no picture" drawing. */
export const findCategoryImage = (slug: string): string | null => IMAGES[slug] ?? null;
