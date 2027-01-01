import type { ThemeConfig } from 'antd';

// antd derives hover and active shades from this value, so it needs the colour itself, not a CSS variable.
// Keep it equal to --app-primary in app.css.
export const antdTheme: ThemeConfig = {
  token: {
    colorPrimary: '#0f766e',
  },
};
