import { useState } from 'react';
import noImageUrl from './assets/no-image.svg';

type CompImageProps = {
  src: string | null | undefined;
  alt: string;
  className?: string;
  loading?: 'lazy' | 'eager';
};

/** An image from data: shows the "no image" picture when the link is missing or does not load. */
export function CompImage({ src, alt, className, loading }: CompImageProps) {
  // Remembers which link failed, so a new link gets its own chance.
  const [failedSrc, setFailedSrc] = useState<string>();
  const isUsable = Boolean(src) && src !== failedSrc;

  return (
    <img
      src={isUsable ? src! : noImageUrl}
      alt={alt}
      className={className}
      loading={loading}
      onError={() => setFailedSrc(src ?? undefined)}
    />
  );
}
