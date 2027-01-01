import { cn } from '@repo/shared';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CompImage } from '@repo/ui';
import { Carousel, type CarouselProps } from 'antd';
import type { ElementRef } from 'react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { findCategory } from '@/lib/find-category';
import { useCategories } from '@/lib/hooks/product/use-categories';
import { translate } from '@/locales/translate';

const AUTOPLAY: CarouselProps['autoplay'] = { dotDuration: true };
const AUTOPLAY_SPEED = 5000;

// Each entry lists slugs in order of preference, because categories are made by the admin and may change.
const getSlides = () =>
  [
    {
      title: translate('home', 'banner_1_title'),
      text: translate('home', 'banner_1_text'),
      categories: [['thoi-trang', 'ao'], ['giay-dep', 'giay'], ['tui-vi']],
      background: 'from-[#ffd9a8] to-[#ff9d7a]',
    },
    {
      title: translate('home', 'banner_2_title'),
      text: translate('home', 'banner_2_text'),
      categories: [['may-tinh', 'laptop', 'dien-tu'], ['am-thanh', 'dien-tu'], ['nha-cua']],
      background: 'from-[#cfe3ff] to-[#9fc0f5]',
    },
    {
      title: translate('home', 'banner_3_title'),
      text: translate('home', 'banner_3_text'),
      categories: [['nha-bep', 'nha-cua'], ['nha-cua']],
      background: 'from-[#d5efdc] to-[#9fd3b4]',
    },
  ] as const;

const getSideBanners = () =>
  [
    { title: translate('home', 'side_1'), category: ['me-va-be'], background: 'from-[#ffe0ea] to-[#f7b3c9]' },
    { title: translate('home', 'side_2'), category: ['nha-sach'], background: 'from-[#fff0c2] to-[#f6d27a]' },
  ] as const;

const ARROW =
  'absolute top-1/2 z-10 hidden h-14 w-9 -translate-y-1/2 cursor-pointer bg-black/20 text-(--app-on-primary) hover:bg-black/35 lg:block';

export function CompHomeBanner() {
  const carousel = useRef<ElementRef<typeof Carousel>>(null);
  const { data, isPending } = useCategories();
  const categories = data?.data ?? [];
  const sideBanners = getSideBanners().flatMap((banner) => {
    const category = findCategory(categories, banner.category);
    return category ? [{ ...banner, category }] : [];
  });
  const hasSide = sideBanners.length > 0 || isPending;

  return (
    <section className="grid gap-1.5 lg:grid-cols-3">
      <div className={cn('relative min-w-0', hasSide ? 'lg:col-span-2' : 'lg:col-span-3')}>
        <button
          type="button"
          aria-label={translate('home', 'previous')}
          className={cn(ARROW, 'left-0')}
          onClick={() => carousel.current?.prev()}
        >
          <ChevronLeft className="mx-auto size-6" />
        </button>
        <Carousel ref={carousel} autoplay={AUTOPLAY} autoplaySpeed={AUTOPLAY_SPEED}>
          {getSlides().map((slide) => {
            const shown = [
              ...new Set(slide.categories.map((slugs) => findCategory(categories, slugs)).filter((found) => found)),
            ];
            return (
              <div key={slide.title}>
                <Link
                  to={shown[0] ? `/search?category_id=${shown[0].id}` : '/search'}
                  className={cn(
                    'flex h-44 items-center justify-between gap-4 bg-linear-to-br px-6 text-(--app-text-strong) hover:text-(--app-text-strong) sm:h-60 lg:px-14',
                    slide.background,
                  )}
                >
                  <div className="max-w-64">
                    <h2 className="text-2xl leading-tight font-bold sm:text-4xl">{slide.title}</h2>
                    <p className="mt-2 text-sm sm:text-base">{slide.text}</p>
                  </div>
                  <div className="flex -space-x-5">
                    {shown.map((category, index) => (
                      <CompImage
                        key={category!.id}
                        src={category!.image_url}
                        alt=""
                        className={cn(
                          'size-24 shrink-0 rounded-full border-4 border-white/70 bg-white/40 p-3 sm:size-32',
                          index > 0 ? 'hidden sm:block' : null,
                        )}
                      />
                    ))}
                  </div>
                </Link>
              </div>
            );
          })}
        </Carousel>
        <button
          type="button"
          aria-label={translate('home', 'next')}
          className={cn(ARROW, 'right-0')}
          onClick={() => carousel.current?.next()}
        >
          <ChevronRight className="mx-auto size-6" />
        </button>
      </div>
      {hasSide ? (
        <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
          {sideBanners.map(({ title, category, background }) => (
            <Link
              key={title}
              to={`/search?category_id=${category.id}`}
              className={cn(
                'flex h-24 items-center justify-between bg-linear-to-br px-5 text-(--app-text-strong) hover:text-(--app-text-strong) lg:h-auto',
                background,
              )}
            >
              <span className="text-lg font-bold lg:text-2xl">{title}</span>
              <CompImage src={category.image_url} alt="" className="size-16 shrink-0 lg:size-24" />
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
