import { Empty, Table, type TableProps } from 'antd';
import { translateUi } from '../locales/texts';
import { usePageInRange } from './use-page-in-range';

type Paging = {
  page: number;
  per_page: number;
  /** undefined while loading. */
  total: number | undefined;
  /** `replace` when the page did not exist, so that the back button does not return to it. */
  onChange: (page: number, options?: { replace: boolean }) => void;
};

type CompTableProps<T> = Omit<TableProps<T>, 'pagination' | 'locale' | 'scroll'> & {
  /** Below this width the table scrolls sideways instead of squeezing its columns. */
  minWidth?: number;
  emptyText?: string;
  /** Pages that come from the API. */
  paging?: Paging;
  /** Splits rows that are all here already. */
  rowsPerPage?: number;
};

const toPagination = ({ page, per_page, total, onChange }: Paging): TableProps['pagination'] => ({
  current: page,
  pageSize: per_page,
  total,
  showSizeChanger: false,
  showTotal: (count) => translateUi('common', 'total', { count }),
  onChange: (next) => onChange(next),
});

/** The table of every list. Columns come from `components/tables/columns`. */
export function CompTable<T extends object>({ minWidth, emptyText, paging, rowsPerPage, ...props }: CompTableProps<T>) {
  usePageInRange({
    page: paging?.page ?? 1,
    per_page: paging?.per_page ?? 1,
    // While the next page loads, `total` is still the one of the page before.
    total: props.loading ? undefined : paging?.total,
    onLeave: (page) => paging?.onChange(page, { replace: true }),
  });
  const localPagination = rowsPerPage
    ? { pageSize: rowsPerPage, hideOnSinglePage: true, showSizeChanger: false }
    : (false as const);

  return (
    <Table<T>
      rowKey="id"
      {...props}
      scroll={minWidth ? { x: minWidth } : undefined}
      locale={emptyText ? { emptyText: <Empty className={paging ? 'py-10' : 'py-6'} description={emptyText} /> } : {}}
      pagination={paging ? toPagination(paging) : localPagination}
    />
  );
}
