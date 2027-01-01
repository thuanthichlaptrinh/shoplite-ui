import { KEYWORD_MAX_LENGTH } from '@repo/shared';
import { Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import { translate } from '@/locales/translate';

const HOT_KEYWORDS = ['Áo thun', 'Tai nghe', 'Giày', 'Laptop', 'Balo', 'Túi', 'Gấu bông', 'Sách'];

/** Remounted by its parent when the keyword in the address changes. */
export function CompSearchBox({ initialKeyword }: { initialKeyword: string }) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState(initialKeyword);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const value = keyword.trim();
    if (value) {
      navigate(`/search?${new URLSearchParams({ keyword: value })}`);
    }
  };

  return (
    <div className="min-w-0 flex-1">
      <form role="search" onSubmit={handleSubmit} className="flex rounded-xs bg-(--app-bg-card) p-0.75 shadow-sm">
        <input
          type="search"
          value={keyword}
          maxLength={KEYWORD_MAX_LENGTH}
          placeholder={translate('header', 'search_placeholder')}
          aria-label={translate('header', 'search_placeholder')}
          onChange={(event) => setKeyword(event.target.value)}
          className="min-w-0 flex-1 px-3 text-sm text-(--app-text-strong) outline-none"
        />
        <button
          type="submit"
          aria-label={translate('header', 'search')}
          className="h-9 w-12 cursor-pointer rounded-xs bg-(--app-primary) text-(--app-on-primary) hover:bg-(--app-primary-dark) lg:w-16"
        >
          <Search className="mx-auto size-4.5" />
        </button>
      </form>
      <nav className="mt-1.5 hidden h-5 flex-wrap gap-x-4 overflow-hidden text-xs leading-5 lg:flex">
        {HOT_KEYWORDS.map((word) => (
          <Link
            key={word}
            to={`/search?${new URLSearchParams({ keyword: word })}`}
            className="text-(--app-on-primary) opacity-90 hover:text-(--app-on-primary) hover:opacity-100"
          >
            {word}
          </Link>
        ))}
      </nav>
    </div>
  );
}
