import { formatDateTime } from '@repo/shared';
import { CompIconAction, CompStatus } from '@repo/ui';
import type { TableColumnsType } from 'antd';
import { Pencil, Trash2 } from 'lucide-react';
import { translate } from '@/locales/translate';
import type { TypeCategory } from '@/types/type-category';

type Options = {
  canManage: boolean;
  onEdit: (category: TypeCategory) => void;
  onDelete: (category: TypeCategory) => void;
};

export function columnCategories({ canManage, onEdit, onDelete }: Options): TableColumnsType<TypeCategory> {
  return [
    {
      title: translate('category', 'name'),
      dataIndex: 'name',
      render: (name: string) => <span className="font-medium">{name}</span>,
    },
    { title: translate('category', 'slug'), dataIndex: 'slug' },
    {
      title: translate('category', 'level'),
      dataIndex: 'parent_id',
      width: 160,
      render: (parentId: number | null) => (
        <CompStatus
          tone={parentId === null ? 'info' : 'neutral'}
          label={translate('category', parentId === null ? 'level_root' : 'level_child')}
        />
      ),
    },
    {
      title: translate('category', 'updated_at'),
      dataIndex: 'updated_at',
      width: 170,
      render: formatDateTime,
    },
    ...(canManage
      ? [
          {
            title: translate('category', 'actions'),
            key: 'actions',
            width: 110,
            render: (_: unknown, category: TypeCategory) => (
              <div className="flex">
                <CompIconAction
                  icon={Pencil}
                  label={translate('common', 'edit')}
                  target={category.name}
                  onClick={() => onEdit(category)}
                />
                <CompIconAction
                  danger
                  icon={Trash2}
                  label={translate('common', 'delete')}
                  target={category.name}
                  onClick={() => onDelete(category)}
                />
              </div>
            ),
          },
        ]
      : []),
  ];
}
