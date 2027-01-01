import { PRODUCT_NAME_MAX_LENGTH, PRODUCT_DESCRIPTION_MAX_LENGTH } from '@repo/shared';
import { PRODUCT_FIELDS, MAX_IMAGE_MB, MAX_IMAGES } from '@/components/product/constants';
import { CompCard, useRevalidateOnLocale, CompLeaveGuard, CompButton } from '@repo/ui';
import { App, Form, Input, Select, Switch } from 'antd';
import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router';
import { CompImageField } from '@/components/product/comp-image-field';
import { CompProductPreview } from '@/components/product/comp-product-preview';
import { CompVariantFields } from '@/components/product/comp-variant-fields';
import { applyFormError, getErrorMessage } from '@/lib/errors';
import { useCategories } from '@/lib/hooks/product/use-categories';
import { useMutationProduct } from '@/lib/hooks/product/use-mutation-product';
import { toFormValues, toPayload, type TypeProductValues } from '@/lib/product-form';
import { translate, translateError } from '@/locales/translate';
import type { TypeProduct } from '@/types/type-product';

/** Mount it with a key that changes with `product`: the form reads it once. */
export function CompProductForm({ product }: { product: TypeProduct | null }) {
  const { message } = App.useApp();
  const navigate = useNavigate();
  const [form] = Form.useForm<TypeProductValues>();
  const categories = useCategories().data?.data;
  const { mutationSave, mutationSetPublished } = useMutationProduct();
  const dirty = useRef(false);
  const isDirty = useCallback(() => dirty.current, []);
  useRevalidateOnLocale(form);

  const isPublished = product?.status === 'PUBLISHED';
  const isSaving = mutationSave.isPending || mutationSetPublished.isPending;
  const soldIds = new Set(product?.variants.filter((variant) => variant.is_sold).map((variant) => variant.id));
  const required = { required: true, message: translateError('validation.required') };

  const submit = async (publish: boolean) => {
    let values: TypeProductValues;
    try {
      await form.validateFields();
      // Includes the variant ids, which have no field of their own.
      values = form.getFieldsValue(true);
    } catch {
      // The errors are shown under the fields. Bring the first one into view.
      const [first] = form.getFieldsError().filter((field) => field.errors.length > 0);
      if (first) {
        form.scrollToField(first.name, { behavior: 'smooth', block: 'center' });
      }
      return;
    }

    if (publish && values.images.length === 0) {
      form.setFields([{ name: 'images', errors: [translateError('business.image_required')] }]);
      form.scrollToField('images', { behavior: 'smooth', block: 'center' });
      return;
    }

    let saved: TypeProduct;
    try {
      saved = (await mutationSave.mutateAsync({ editing: product, payload: toPayload(values) })).data;
    } catch (error) {
      if (!applyFormError(form, error, PRODUCT_FIELDS)) {
        message.error(getErrorMessage(error));
      }
      return;
    }

    dirty.current = false;
    if (publish) {
      try {
        await mutationSetPublished.mutateAsync({ id: saved.id, published: true });
        message.success(translate('product', 'published'));
      } catch (error) {
        // The draft is safe: say what stops it from being published and stay on it.
        message.error(getErrorMessage(error));
        navigate(`/products/${saved.id}`, { replace: true });
        return;
      }
    } else {
      message.success(translate('product', isPublished ? 'saved' : 'draft_saved'));
    }
    navigate('/products');
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={toFormValues(product)}
      onValuesChange={() => {
        dirty.current = true;
      }}
    >
      <div className="grid items-start gap-4 xl:grid-cols-[1fr_18rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <CompCard title={translate('product', 'section_basic')}>
            <Form.Item
              name="images"
              label={translate('product', 'images')}
              extra={translate('product', 'images_hint', { max: MAX_IMAGES, size: MAX_IMAGE_MB })}
            >
              <CompImageField />
            </Form.Item>
            <Form.Item name="name" label={translate('product', 'name')} rules={[{ ...required, whitespace: true }]}>
              <Input
                showCount
                maxLength={PRODUCT_NAME_MAX_LENGTH}
                placeholder={translate('product', 'name_placeholder')}
              />
            </Form.Item>
            <Form.Item name="category_id" label={translate('product', 'category')} rules={[required]}>
              <Select
                showSearch={{ optionFilterProp: 'label' }}
                options={categories?.map(({ id, name }) => ({ value: id, label: name }))}
              />
            </Form.Item>
            <Form.Item name="description" label={translate('product', 'description')}>
              <Input.TextArea
                showCount
                rows={7}
                maxLength={PRODUCT_DESCRIPTION_MAX_LENGTH}
                placeholder={translate('product', 'description_placeholder')}
              />
            </Form.Item>
          </CompCard>
          <CompCard title={translate('product', 'section_sales')}>
            <div className="mb-5 flex items-center gap-3">
              <Form.Item noStyle name="has_options" valuePropName="checked">
                <Switch aria-label={translate('product', 'has_options')} disabled={soldIds.size > 0} />
              </Form.Item>
              <div>
                <p>{translate('product', 'has_options')}</p>
                <p className="text-sm text-(--app-text-muted)">{translate('product', 'has_options_hint')}</p>
              </div>
            </div>
            <CompVariantFields form={form} soldIds={soldIds} />
          </CompCard>
        </div>
        <CompProductPreview form={form} />
      </div>
      <CompLeaveGuard isDirty={isDirty} />
      <div className="sticky bottom-0 z-10 mt-4 flex flex-wrap justify-end gap-3 rounded-t-lg border-t border-(--app-border) bg-(--app-bg-card) px-5 py-3 shadow-lg">
        <CompButton disabled={isSaving} onClick={() => navigate('/products')}>
          {translate('common', 'cancel')}
        </CompButton>
        {isPublished || product?.is_hidden ? (
          <CompButton type="primary" loading={isSaving} onClick={() => submit(false)}>
            {translate('common', 'save')}
          </CompButton>
        ) : (
          <>
            <CompButton disabled={isSaving} onClick={() => submit(false)}>
              {translate('product', 'save_draft')}
            </CompButton>
            <CompButton type="primary" loading={isSaving} onClick={() => submit(true)}>
              {translate('product', 'save_publish')}
            </CompButton>
          </>
        )}
      </div>
    </Form>
  );
}
