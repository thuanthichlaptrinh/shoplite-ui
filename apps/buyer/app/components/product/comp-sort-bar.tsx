import { CompButton } from '@repo/ui';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Select } from 'antd';
import { isSortAvailable } from '@/lib/search-params';
import { translate } from '@/locales/translate';
import type { TypeProductSort } from '@/types/type-product';

const getTabs = (): readonly { value: TypeProductSort; label: string }[] => [
  { value: 'popular', label: translate('search', 'popular') },
  { value: 'newest', label: translate('search', 'newest') },
  { value: 'best_selling', label: translate('search', 'best_selling') },
];
const getPriceOptions = (): { value: TypeProductSort; label: string }[] => [
  { value: 'price', label: translate('search', 'price_asc') },
  { value: '-price', label: translate('search', 'price_desc') },
];

type CompSortBarProps = {
  sort: TypeProductSort;
  page: number;
  totalPages: number;
  onSortChange: (sort: TypeProductSort) => void;
  onPageChange: (page: number) => void;
};

export function CompSortBar({ sort, page, totalPages, onSortChange, onPageChange }: CompSortBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5 bg-black/3 px-5 py-3 text-sm">
      <span className="hidden text-(--app-text-muted) sm:inline">{translate('search', 'sort_by')}</span>
      {getTabs()
        .filter((tab) => isSortAvailable(tab.value))
        .map((tab) => (
          <CompButton
            key={tab.value}
            type={tab.value === sort ? 'primary' : 'default'}
            onClick={() => onSortChange(tab.value)}
          >
            {tab.label}
          </CompButton>
        ))}
      <Select<TypeProductSort>
        className="w-44"
        placeholder={translate('search', 'price')}
        aria-label={translate('search', 'price')}
        value={sort === 'price' || sort === '-price' ? sort : null}
        options={getPriceOptions()}
        onChange={onSortChange}
      />
      {totalPages > 0 ? (
        <div className="ml-auto flex items-center gap-1">
          <span className="mr-3">
            <span className="text-(--app-primary)">{page}</span>/{totalPages}
          </span>
          <CompButton
            icon={<ChevronLeft className="size-4" />}
            aria-label={translate('search', 'previous_page')}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          />
          <CompButton
            icon={<ChevronRight className="size-4" />}
            aria-label={translate('search', 'next_page')}
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          />
        </div>
      ) : null}
    </div>
  );
}
