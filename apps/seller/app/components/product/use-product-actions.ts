import { App } from 'antd';
import { getErrorMessage } from '@/lib/errors';
import { useProductMutations } from '@/lib/hooks/use-product';
import { translate } from '@/locales/translate';
import type { TypeProduct } from '@/types/type-product';

/** Publish, unpublish and delete, with their messages. Shared by the list and the edit page. */
export function useProductActions() {
  const { message, modal } = App.useApp();
  const { setPublished, remove } = useProductMutations();

  const togglePublished = async (product: TypeProduct): Promise<void> => {
    const published = product.status !== 'PUBLISHED';
    try {
      await setPublished.mutateAsync({ id: product.id, published });
      message.success(translate('product', published ? 'published' : 'unpublished'));
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  const confirmRemove = (product: TypeProduct, onRemoved?: () => void) =>
    modal.confirm({
      title: translate('product', 'delete_confirm', { name: product.name }),
      content: translate('product', 'delete_hint'),
      okText: translate('common', 'delete'),
      okButtonProps: { danger: true },
      cancelText: translate('common', 'cancel'),
      onOk: async () => {
        try {
          await remove.mutateAsync(product);
          message.success(translate('product', 'deleted'));
          onRemoved?.();
        } catch (error) {
          message.error(getErrorMessage(error));
        }
      },
    });

  return { togglePublished, confirmRemove, publishingId: setPublished.isPending ? setPublished.variables.id : null };
}
