import { changeLocale, LOCALES, useLocale, type Locale, cn } from '@repo/shared';
import { Dropdown } from 'antd';
import { ChevronDown, Globe } from 'lucide-react';

/** Each language is written in itself, so its reader recognises it. */
const NAMES: Record<Locale, string> = { vi: 'Tiếng Việt', en: 'English' };

const ITEMS = LOCALES.map((locale) => ({ key: locale, label: NAMES[locale] }));

export function CompLocaleSwitch({ className = '' }: { className?: string }) {
  const current = useLocale();

  return (
    <Dropdown
      menu={{ items: ITEMS, selectedKeys: [current], onClick: ({ key }) => changeLocale(key as Locale) }}
      trigger={['click']}
    >
      <button
        type="button"
        aria-label={`Ngôn ngữ / Language: ${NAMES[current]}`}
        className={cn('flex cursor-pointer items-center gap-1 hover:opacity-80', className)}
      >
        <Globe className="size-4" />
        {NAMES[current]}
        <ChevronDown className="size-3.5" />
      </button>
    </Dropdown>
  );
}
