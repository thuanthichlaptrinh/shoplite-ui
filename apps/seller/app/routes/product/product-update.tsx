import { useLocale } from '@repo/shared';
import { ApiError } from '@repo/api';
import { CompPageHeader, CompStatus } from '@repo/ui';
import { Alert, Button, Spin } from 'antd';
import { Eye, EyeOff, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router';
import { CompLoadError } from '@/components/common/comp-load-error';
import { CompProductForm } from '@/components/product/comp-product-form';
import { useProductActions } from '@/components/product/use-product-actions';
import { useProduct } from '@/lib/hooks/use-product';
import { productStatus } from '@/lib/product-status';
import { translate } from '@/locales/translate';
import NotFoundPage from '@/routes/error/not-found';
import type { TypeProduct } from '@/types/type-product';
import type { Route } from './+types/product-update';

export default function ProductUpdatePage({ params }: Route.ComponentProps) {
  useLocale();
  const id = Number(params.id);
  const query = useProduct(id);

  if (query.error instanceof ApiError && query.error.status === 404) {
    return <NotFoundPage />;
  }
  if (query.isError) {
    return <CompLoadError onRetry={query.refetch} />;
  }
  return query.data ? <ProductEditor key={id} latest={query.data.data} /> : <Spin className="py-40" />;
}

function ProductEditor({ latest }: { latest: TypeProduct }) {
  const navigate = useNavigate();
  const { togglePublished, confirmRemove, publishingId } = useProductActions();
  // The form keeps the version it was opened with. A background refresh must not replace lock_version under it,
  // or someone else's change would be overwritten without a warning.
  const [opened, setOpened] = useState(latest);
  const isPublished = opened.status === 'PUBLISHED';
  const { label, tone } = productStatus(opened);

  // Publishing from the header changes the version, so the form starts again from the new one.
  if (latest.status !== opened.status) {
    setOpened(latest);
  }

  return (
    <>
      <CompPageHeader
        title={translate('product', 'update')}
        actions={
          <div className="flex items-center gap-2">
            <CompStatus tone={tone} label={label} />
            {isPublished ? (
              <Button
                icon={<EyeOff className="size-4" />}
                loading={publishingId === opened.id}
                disabled={opened.is_hidden}
                onClick={() => togglePublished(opened)}
              >
                {translate('product', 'unpublish')}
              </Button>
            ) : null}
            <Button
              danger
              icon={<Trash2 className="size-4" />}
              onClick={() => confirmRemove(opened, () => navigate('/products'))}
            >
              {translate('common', 'delete')}
            </Button>
          </div>
        }
      />
      {opened.is_hidden ? (
        <Alert showIcon type="warning" icon={<Eye />} title={translate('product', 'hidden_hint')} />
      ) : null}
      <CompProductForm key={opened.lock_version} product={opened} />
    </>
  );
}
