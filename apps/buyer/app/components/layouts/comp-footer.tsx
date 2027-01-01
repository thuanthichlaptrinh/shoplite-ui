import { CompLocaleSwitch } from '@repo/ui';
import { Link } from 'react-router';
import { useCategories } from '@/lib/hooks/product/use-categories';
import { translate } from '@/locales/translate';

const getColumns = () =>
  [
    {
      title: translate('footer', 'customer_care'),
      items: [translate('footer', 'help'), translate('footer', 'how_to_buy'), translate('footer', 'returns')],
    },
    {
      title: translate('footer', 'about'),
      items: [translate('footer', 'intro'), translate('footer', 'terms'), translate('footer', 'privacy')],
    },
    {
      title: translate('footer', 'payment'),
      items: [translate('footer', 'cod'), translate('footer', 'online')],
    },
  ] as const;

const EXPLORE_SIZE = 4;

export function CompFooter() {
  const categories = useCategories();

  return (
    <footer className="mt-12 border-t-4 border-(--app-primary) bg-(--app-bg-card) text-xs text-(--app-text-muted)">
      <div className="mx-auto grid max-w-300 grid-cols-2 gap-8 px-4 py-10 lg:grid-cols-4 xl:px-0">
        {getColumns().map((column) => (
          <section key={column.title}>
            <h2 className="mb-4 font-bold text-(--app-text-strong) uppercase">{column.title}</h2>
            <ul className="flex flex-col gap-2.5">
              {column.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        ))}
        <section>
          <h2 className="mb-4 font-bold text-(--app-text-strong) uppercase">{translate('footer', 'explore')}</h2>
          <ul className="flex flex-col gap-2.5">
            {categories.data?.data.slice(0, EXPLORE_SIZE).map((category) => (
              <li key={category.id}>
                <Link
                  to={`/search?category_id=${category.id}`}
                  className="text-(--app-text-muted) hover:text-(--app-primary)"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <div className="flex flex-col items-center gap-3 border-t border-(--app-border) bg-(--app-bg-body) px-4 py-6 text-center">
        <CompLocaleSwitch />
        <p>{translate('footer', 'note')}</p>
      </div>
    </footer>
  );
}
