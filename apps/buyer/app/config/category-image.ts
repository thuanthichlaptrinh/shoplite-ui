import books from '@/assets/categories/books.webp';
import cooking from '@/assets/categories/cooking.webp';
import couchAndLamp from '@/assets/categories/couch-and-lamp.webp';
import handbag from '@/assets/categories/handbag.webp';
import headphone from '@/assets/categories/headphone.webp';
import laptop from '@/assets/categories/laptop.webp';
import lotionBottle from '@/assets/categories/lotion-bottle.webp';
import mobilePhone from '@/assets/categories/mobile-phone.webp';
import runningShoe from '@/assets/categories/running-shoe.webp';
import tShirt from '@/assets/categories/t-shirt.webp';
import teddyBear from '@/assets/categories/teddy-bear.webp';
import watch from '@/assets/categories/watch.webp';

/** Categories have no picture in the database yet, so ShopLite's own drawings are matched by slug. */
const IMAGES: Record<string, string> = {
  'thoi-trang': tShirt,
  ao: tShirt,
  'dien-thoai': mobilePhone,
  'may-tinh': laptop,
  laptop: laptop,
  'dien-tu': headphone,
  'am-thanh': headphone,
  'dong-ho': watch,
  giay: runningShoe,
  'tui-vi': handbag,
  'nha-bep': cooking,
  'nha-cua': couchAndLamp,
  'lam-dep': lotionBottle,
  'me-va-be': teddyBear,
  'nha-sach': books,
};

/** null shows the "no picture" drawing. */
export const findCategoryImage = (slug: string): string | null => IMAGES[slug] ?? null;
