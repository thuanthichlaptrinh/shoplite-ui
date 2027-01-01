import { TreeSelect, type TreeSelectProps } from 'antd';
import { CATEGORY_FIELD_NAMES } from '@/components/form/product/constants';
import { useCategoryTree } from '@/lib/hooks/category/use-category-tree';
import { translate } from '@/locales/translate';

/** The whole tree, searchable by name. */
export function CompCategorySelect(props: TreeSelectProps<number | undefined>) {
  const categories = useCategoryTree();
  return (
    <TreeSelect
      treeDefaultExpandAll
      showSearch={{ treeNodeFilterProp: 'name' }}
      fieldNames={CATEGORY_FIELD_NAMES}
      loading={categories.isPending}
      // Otherwise the id shows until the names have arrived.
      disabled={categories.isPending}
      placeholder={translate('product', 'filter_category')}
      treeData={categories.data?.data}
      {...props}
      value={categories.data ? props.value : undefined}
    />
  );
}
