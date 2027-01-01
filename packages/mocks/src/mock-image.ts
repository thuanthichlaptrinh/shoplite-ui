const FILES = import.meta.glob<string>('./images/*.webp', { eager: true, query: '?url', import: 'default' });

function urlOf(file: string): string {
  const url = FILES[`./images/${file}.webp`];
  if (!url) {
    throw new Error(`No sample image "${file}".`);
  }
  return url;
}

/** The picture of a category, on a transparent background. */
export const mockIcon = (drawing: string): string => urlOf(`icon-${drawing}`);

/** Two pictures of one product: the whole thing, then a close-up. */
export const mockImages = (drawing: string): string[] => [urlOf(`${drawing}-1`), urlOf(`${drawing}-2`)];
