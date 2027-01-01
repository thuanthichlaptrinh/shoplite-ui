import { KEYWORD_MAX_LENGTH } from '@repo/shared';
import { AutoComplete, Input } from 'antd';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';

type CompGlobalSearchProps = {
  placeholder: string;
  /** The lists that can be searched. `query` is ready to put after the "?". */
  getTargets: (keyword: string, query: string) => { path: string; label: string }[];
};

/** One box for several lists: the text is typed first, then the list is picked. */
export function CompGlobalSearch({ placeholder, getTargets }: CompGlobalSearchProps) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const text = keyword.trim();
  const options = text
    ? getTargets(text, new URLSearchParams({ keyword: text }).toString()).map(({ path, label }) => ({
        value: path,
        label,
      }))
    : [];

  return (
    <AutoComplete
      defaultActiveFirstOption
      className="w-full max-w-90"
      value={keyword}
      options={options}
      onSelect={(path: string) => {
        setKeyword('');
        navigate(path);
      }}
      // Moving through the options must not write their path into the box.
      onChange={(value: string) => setKeyword(value?.startsWith('/') ? '' : (value ?? ''))}
    >
      <Input
        allowClear
        variant="filled"
        className="rounded-full"
        maxLength={KEYWORD_MAX_LENGTH}
        prefix={<Search className="size-4 text-(--app-text-muted)" />}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </AutoComplete>
  );
}
