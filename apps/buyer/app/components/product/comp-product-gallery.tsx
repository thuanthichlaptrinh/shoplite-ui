import { cn } from '@repo/shared';
import { CompImage } from '@repo/ui';
import { useState } from 'react';
import { translate } from '@/locales/translate';

type CompProductGalleryProps = {
  images: string[];
  name: string;
  /** Shown instead of the gallery image once a variant is chosen. */
  variantImage: string | null | undefined;
  onSelectImage: () => void;
};

export function CompProductGallery({ images, name, variantImage, onSelectImage }: CompProductGalleryProps) {
  const [index, setIndex] = useState(0);

  return (
    <div className="w-full shrink-0 lg:w-112">
      <CompImage src={variantImage ?? images[index]} alt={name} className="aspect-square w-full" />
      <div className="mt-2.5 grid grid-cols-5 gap-2.5">
        {images.map((image, position) => (
          <button
            key={image}
            type="button"
            aria-label={translate('product', 'view_image', { number: position + 1 })}
            className={cn(
              'cursor-pointer border-2',
              !variantImage && position === index
                ? 'border-(--app-primary)'
                : 'border-transparent hover:border-(--app-primary)',
            )}
            onClick={() => {
              setIndex(position);
              onSelectImage();
            }}
          >
            <CompImage src={image} alt="" className="w-full" />
          </button>
        ))}
      </div>
    </div>
  );
}
