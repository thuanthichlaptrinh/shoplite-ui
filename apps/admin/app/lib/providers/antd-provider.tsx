import { App, ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import type { ReactNode } from 'react';
import { antdTheme } from '@/config/antd-config';

/** `App` lets message and modal read the theme: get them with App.useApp(). */
export function AntdProvider({ children }: { children: ReactNode }) {
  return (
    <ConfigProvider locale={viVN} theme={antdTheme}>
      <App>{children}</App>
    </ConfigProvider>
  );
}
