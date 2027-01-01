import { MAX_IMAGE_MB } from '@/components/product/constants';
const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;
const HEADER_LENGTH = 12;

const startsWith = (bytes: Uint8Array, signature: number[], offset = 0) =>
  signature.every((byte, index) => bytes[offset + index] === byte);

/** Looks at the first bytes of the file: its name and declared type can say anything (PRD-16). */
export function isSupportedImage(header: Uint8Array): boolean {
  const isJpeg = startsWith(header, [0xff, 0xd8, 0xff]);
  const isPng = startsWith(header, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const isWebp = startsWith(header, [0x52, 0x49, 0x46, 0x46]) && startsWith(header, [0x57, 0x45, 0x42, 0x50], 8);
  return isJpeg || isPng || isWebp;
}

export async function checkImageFile(file: File): Promise<'ok' | 'too_big' | 'bad_type'> {
  if (file.size > MAX_IMAGE_BYTES) {
    return 'too_big';
  }
  const header = new Uint8Array(await file.slice(0, HEADER_LENGTH).arrayBuffer());
  return isSupportedImage(header) ? 'ok' : 'bad_type';
}
