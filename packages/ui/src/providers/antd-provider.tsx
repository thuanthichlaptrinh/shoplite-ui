import { StyleProvider } from '@ant-design/cssinjs';
import { useLocale } from '@repo/shared';
import { App, ConfigProvider, type ThemeConfig } from 'antd';
import enUS from 'antd/locale/en_US';
import viVN from 'antd/locale/vi_VN';
import type { ReactNode } from 'react';

/** Every modal and confirm dialog opens in the middle of the screen. */
const MODAL = { centered: true };

const ANTD_LOCALES = { vi: viVN, en: enUS };

type AntdProviderProps = {
  /** Each app has its own brand colour. */
  theme: ThemeConfig;
  children: ReactNode;
};

/**
 * `layer` puts antd's styles in `@layer antd`, which every app.css orders before Tailwind's utilities.
 * Otherwise antd's global rules, such as the blue link colour, would beat any utility class.
 *
 * `App` lets message and modal read the theme: get them with App.useApp().
 */
export function AntdProvider({ theme, children }: AntdProviderProps) {
  const locale = useLocale();

  return (
    <StyleProvider layer>
      <ConfigProvider locale={ANTD_LOCALES[locale]} theme={theme} modal={MODAL}>
        <App>{children}</App>
      </ConfigProvider>
    </StyleProvider>
  );
}
