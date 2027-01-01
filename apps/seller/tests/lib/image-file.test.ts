import { expect, it } from 'vitest';
import { isSupportedImage } from '@/lib/image-file';

it('recognises pictures by their content', () => {
  expect(isSupportedImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
  expect(isSupportedImage(new TextEncoder().encode('RIFF1234WEBP'))).toBe(true);
  expect(isSupportedImage(new TextEncoder().encode('RIFF1234WAVE'))).toBe(false);
  expect(isSupportedImage(new TextEncoder().encode('<html>hello'))).toBe(false);
});
