import { Button, Space, type TableColumnsType } from 'antd';
import dayjs from 'dayjs';
import { translate } from '@/locales/translate';
import type { TypeCategory } from '@/types/type-category';

type Options = {
  onEdit: (category: TypeCategory) => void;
  onDelete: (category: TypeCategory) => void;
};

export function columnCategories({ onEdit, onDelete }: Options): TableColumnsType<TypeCategory> {
  return [
    { title: translate('category', 'name'), dataIndex: 'name' },
    { title: translate('category', 'slug'), dataIndex: 'slug' },
    {
      title: translate('category', 'updated_at'),
      dataIndex: 'updated_at',
      width: 180,
      render: (value: string) => dayjs(value).format('DD/MM/YYYY HH:mm'),
    },
    {
      title: translate('category', 'actions'),
      key: 'actions',
      width: 160,
      render: (_, category) => (
        <Space>
          <Button size="small" onClick={() => onEdit(category)}>
            {translate('common', 'edit')}
          </Button>
          <Button size="small" danger onClick={() => onDelete(category)}>
            {translate('common', 'delete')}
          </Button>
        </Space>
      ),
    },
  ];
}
