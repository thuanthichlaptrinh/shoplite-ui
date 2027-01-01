import latin from '@fontsource-variable/roboto/files/roboto-latin-wght-normal.woff2?url';
import vietnamese from '@fontsource-variable/roboto/files/roboto-vietnamese-wght-normal.woff2?url';

/** Fetched together with the CSS, so text does not reflow when the font arrives late. */
export const FONT_PRELOADS = [latin, vietnamese];
