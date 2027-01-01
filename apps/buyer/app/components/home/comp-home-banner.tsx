import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CompImage } from '@repo/ui';
import { Carousel, type CarouselProps } from 'antd';
import type { ElementRef } from 'react';
import { useRef } from 'react';
import { Link } from 'react-router';
import { useCategories } from '@/lib/hooks/product/use-products';
import { translate } from '@/locales/translate';

const AUTOPLAY: CarouselProps['autoplay'] = { dotDuration: true };
const AUTOPLAY_SPEED = 5000;

// Category ids match the sample data. Real banners will come from the API with their own links.
const getSlides = () =>
  [
    {
      title: translate('home', 'banner_1_title'),
      text: translate('home', 'banner_1_text'),
      categories: [1, 6, 7],
      background: 'from-[#ffd9a8] to-[#ff9d7a]',
    },
    {
      title: translate('home', 'banner_2_title'),
      text: translate('home', 'banner_2_text'),
      categories: [3, 4, 9],
      background: 'from-[#cfe3ff] to-[#9fc0f5]',
    },
    {
      title: translate('home', 'banner_3_title'),
      text: translate('home', 'banner_3_text'),
      categories: [8, 9],
      background: 'from-[#d5efdc] to-[#9fd3b4]',
    },
  ] as const;

const getSideBanners = () =>
  [
    { title: translate('home', 'side_1'), category: 11, background: 'from-[#ffe0ea] to-[#f7b3c9]' },
    { title: translate('home', 'side_2'), category: 12, background: 'from-[#fff0c2] to-[#f6d27a]' },
  ] as const;

const ARROW =
  'absolute top-1/2 z-10 hidden h-14 w-9 -translate-y-1/2 cursor-pointer bg-black/20 text-(--app-on-primary) hover:bg-black/35 lg:block';

export function CompHomeBanner() {
  const carousel = useRef<ElementRef<typeof Carousel>>(null);
  const categories = useCategories().data?.data ?? [];
  const imageOf = (id: number) => categories.find((category) => category.id === id)?.image_url;

  return (
    <section className="grid gap-1.5 lg:grid-cols-3">
      <div className="relative min-w-0 lg:col-span-2">
        <button
          type="button"
          aria-label={translate('home', 'previous')}
          className={`${ARROW} left-0`}
          onClick={() => carousel.current?.prev()}
        >
          <ChevronLeft className="mx-auto size-6" />
        </button>
        <Carousel ref={carousel} autoplay={AUTOPLAY} autoplaySpeed={AUTOPLAY_SPEED}>
          {getSlides().map((slide) => (
            <div key={slide.title}>
              <Link
                to={`/search?category_id=${slide.categories[0]}`}
                className={`flex h-44 items-center justify-between gap-4 bg-linear-to-br px-6 text-(--app-text-strong) hover:text-(--app-text-strong) sm:h-60 lg:px-14 ${slide.background}`}
              >
                <div className="max-w-64">
                  <h2 className="text-2xl leading-tight font-bold sm:text-4xl">{slide.title}</h2>
                  <p className="mt-2 text-sm sm:text-base">{slide.text}</p>
                </div>
                <div className="flex -space-x-5">
                  {slide.categories.map((id, index) => (
                    <CompImage
                      key={id}
                      src={imageOf(id)}
                      alt=""
                      className={`size-24 shrink-0 rounded-full border-4 border-white/70 bg-white/40 p-3 sm:size-32 ${index > 0 ? 'hidden sm:block' : ''}`}
                    />
                  ))}
                </div>
              </Link>
            </div>
          ))}
        </Carousel>
        <button
          type="button"
          aria-label={translate('home', 'next')}
          className={`${ARROW} right-0`}
          onClick={() => carousel.current?.next()}
        >
          <ChevronRight className="mx-auto size-6" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
        {getSideBanners().map((banner) => (
          <Link
            key={banner.title}
            to={`/search?category_id=${banner.category}`}
            className={`flex h-24 items-center justify-between bg-linear-to-br px-5 text-(--app-text-strong) hover:text-(--app-text-strong) lg:h-auto ${banner.background}`}
          >
            <span className="text-lg font-bold lg:text-2xl">{banner.title}</span>
            <CompImage src={imageOf(banner.category)} alt="" className="size-16 shrink-0 lg:size-24" />
          </Link>
        ))}
      </div>
    </section>
  );
}
