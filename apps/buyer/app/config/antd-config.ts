import type { ThemeConfig } from 'antd';

// Keep colorPrimary equal to --app-primary in app.css.
export const antdTheme: ThemeConfig = {
  token: {
    fontFamily: 'var(--font-sans)',
    colorPrimary: '#ee4f1f',
    borderRadius: 2,
  },
};
