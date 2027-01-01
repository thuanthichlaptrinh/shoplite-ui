import { Empty, Table, type TableProps } from 'antd';
import { translateUi } from '../locales/texts';

type Paging = {
  page: number;
  per_page: number;
  /** undefined while loading. */
  total: number | undefined;
  onChange: (page: number) => void;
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
  onChange,
});

/** The table of every list. Columns come from `components/tables/columns`. */
export function CompTable<T extends object>({ minWidth, emptyText, paging, rowsPerPage, ...props }: CompTableProps<T>) {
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
