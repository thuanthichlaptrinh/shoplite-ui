/** Sample data unless asked otherwise, so the page works without the backend. */
export const USE_API = import.meta.env.VITE_USE_API === 'true';
/** Empty means same origin. */
export const API_URL: string = import.meta.env.VITE_API_URL ?? '';
