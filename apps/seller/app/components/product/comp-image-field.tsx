import { cn } from '@repo/shared';
import { CompImage, CompButton } from '@repo/ui';
import { App, Tooltip, Upload } from 'antd';
import { ImagePlus, Star, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { MAX_IMAGE_MB, MAX_IMAGES } from '@/components/product/constants';
import { apiUploadImage } from '@/api/api-product';
import { getErrorMessage } from '@/lib/errors';
import { checkImageFile } from '@/lib/image-file';
import { translate } from '@/locales/translate';

type CompImageFieldProps = {
  /** Given by Form.Item. */
  id?: string;
  value?: string[];
  onChange?: (value: string[]) => void;
};

const TILE = 'size-26 rounded-md border';

export function CompImageField({ id, value = [], onChange }: CompImageFieldProps) {
  const { message } = App.useApp();
  const [uploading, setUploading] = useState(false);
  const lastBatch = useRef<unknown>(null);

  const addFiles = async (files: File[]) => {
    const room = MAX_IMAGES - value.length;
    if (files.length > room) {
      message.warning(translate('product', 'image_too_many', { max: room }));
    }
    setUploading(true);
    const added: string[] = [];
    for (const file of files.slice(0, room)) {
      const check = await checkImageFile(file);
      if (check !== 'ok') {
        const key = check === 'too_big' ? 'image_too_big' : 'image_bad_type';
        message.error(translate('product', key, { name: file.name, size: MAX_IMAGE_MB }));
        continue;
      }
      try {
        added.push((await apiUploadImage(file)).data.url);
      } catch (error) {
        message.error(getErrorMessage(error));
      }
    }
    setUploading(false);
    if (added.length > 0) {
      onChange?.([...value, ...added]);
    }
  };

  return (
    <div id={id} className="flex flex-wrap gap-3">
      {value.map((url, index) => (
        <div key={url} className={cn('group relative overflow-hidden border-(--app-border)', TILE)}>
          <CompImage src={url} alt="" className="size-full object-cover" />
          {index === 0 ? (
            <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-xs text-(--app-on-primary)">
              {translate('product', 'image_cover')}
            </span>
          ) : (
            <Tooltip title={translate('product', 'image_set_cover')}>
              <CompButton
                size="small"
                className="absolute! bottom-1 left-1"
                aria-label={translate('product', 'image_set_cover')}
                icon={<Star className="size-3.5" />}
                onClick={() => onChange?.([url, ...value.filter((other) => other !== url)])}
              />
            </Tooltip>
          )}
          <CompButton
            size="small"
            className="absolute! top-1 right-1"
            aria-label={translate('product', 'image_remove', { number: index + 1 })}
            icon={<X className="size-3.5" />}
            onClick={() => onChange?.(value.filter((other) => other !== url))}
          />
        </div>
      ))}
      {value.length < MAX_IMAGES ? (
        <Upload
          multiple
          accept="image/jpeg,image/png,image/webp"
          showUploadList={false}
          disabled={uploading}
          beforeUpload={(_, files) => {
            // antd calls this once per file, with the same list each time.
            if (lastBatch.current !== files) {
              lastBatch.current = files;
              void addFiles(files);
            }
            return Upload.LIST_IGNORE;
          }}
        >
          <button
            type="button"
            disabled={uploading}
            className={cn(
              'flex cursor-pointer flex-col items-center justify-center gap-1.5 border-dashed border-(--app-primary) text-sm text-(--app-primary) hover:bg-(--app-primary-soft) disabled:opacity-50',
              TILE,
            )}
          >
            <ImagePlus className="size-6" />
            {translate('product', 'image_add')}
            <span className="text-xs">
              {value.length}/{MAX_IMAGES}
            </span>
          </button>
        </Upload>
      ) : null}
    </div>
  );
}
