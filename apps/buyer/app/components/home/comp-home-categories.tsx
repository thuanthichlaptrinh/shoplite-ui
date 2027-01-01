import { CompImage } from '@repo/ui';
import { Link } from 'react-router';
import { useCategories } from '@/lib/hooks/product/use-products';
import { translate } from '@/locales/translate';

const PLACEHOLDER_KEYS = Array.from({ length: 12 }, (_, index) => index);
const CELL_IMAGE = 'size-14 sm:size-20';

export function CompHomeCategories() {
  const categories = useCategories();

  return (
    <section className="bg-(--app-bg-card)">
      <h2 className="px-5 py-4 text-base text-(--app-text-muted) uppercase">{translate('home', 'categories')}</h2>
      <ul className="grid grid-cols-4 gap-px border-t border-(--app-border) bg-(--app-border) lg:grid-cols-6">
        {categories.data?.data.map((category) => (
          <li key={category.id} className="bg-(--app-bg-card)">
            <Link
              to={`/search?category_id=${category.id}`}
              className="flex h-full flex-col items-center gap-2 px-1 py-4 text-center text-sm text-(--app-text-strong) hover:text-(--app-text-strong) hover:shadow-md"
            >
              <CompImage src={category.image_url} alt="" className={CELL_IMAGE} />
              {category.name}
            </Link>
          </li>
        ))}
        {categories.isPending
          ? PLACEHOLDER_KEYS.map((key) => (
              <li key={key} className="flex flex-col items-center gap-2 bg-(--app-bg-card) py-4">
                <span className={`${CELL_IMAGE} rounded-full bg-(--app-bg-body)`} />
                <span className="h-5" />
              </li>
            ))
          : null}
      </ul>
    </section>
  );
}
