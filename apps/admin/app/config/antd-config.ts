import type { ThemeConfig } from 'antd';

// Keep colorPrimary equal to --app-primary in app.css.
export const antdTheme: ThemeConfig = {
  token: {
    fontFamily: 'var(--font-sans)',
    colorPrimary: '#3366f0',
    colorText: '#1c2233',
    colorTextSecondary: '#6b7285',
    colorBorderSecondary: '#e8eaf1',
    borderRadius: 8,
  },
  components: {
    Table: { headerBg: '#f6f7fb', headerColor: '#6b7285', headerSplitColor: 'transparent' },
  },
};
