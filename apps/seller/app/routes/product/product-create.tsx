import { useLocale } from '@repo/shared';
import { CompPageHeader } from '@repo/ui';
import { CompProductForm } from '@/components/product/comp-product-form';
import { translate } from '@/locales/translate';

export default function ProductCreatePage() {
  useLocale();
  return (
    <>
      <CompPageHeader title={translate('product', 'create')} />
      <CompProductForm product={null} />
    </>
  );
}
