import { useConfirm } from '@repo/ui';
import { App } from 'antd';
import { getErrorMessage } from '@/lib/errors';
import { useMutationProduct } from '@/lib/hooks/product/use-mutation-product';
import { translate } from '@/locales/translate';
import type { TypeProduct } from '@/types/type-product';

/** Publish, unpublish and delete, with their messages. Shared by the list and the edit page. */
export function useProductActions() {
  const { message } = App.useApp();
  const confirm = useConfirm();
  const { mutationSetPublished, mutationDelete } = useMutationProduct();

  const togglePublished = async (product: TypeProduct): Promise<void> => {
    const published = product.status !== 'PUBLISHED';
    try {
      await mutationSetPublished.mutateAsync({ id: product.id, published });
      message.success(translate('product', published ? 'published' : 'unpublished'));
    } catch (error) {
      message.error(getErrorMessage(error));
    }
  };

  const confirmRemove = (product: TypeProduct, onRemoved?: () => void) =>
    confirm({
      title: translate('product', 'delete_confirm', { name: product.name }),
      content: translate('product', 'delete_hint'),
      okText: translate('common', 'delete'),
      danger: true,
      onOk: async () => {
        try {
          await mutationDelete.mutateAsync(product);
          message.success(translate('product', 'deleted'));
          onRemoved?.();
        } catch (error) {
          message.error(getErrorMessage(error));
        }
      },
    });

  return {
    togglePublished,
    confirmRemove,
    publishingId: mutationSetPublished.isPending ? mutationSetPublished.variables.id : null,
  };
}
