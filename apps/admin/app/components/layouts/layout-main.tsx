import { Layout, Menu } from 'antd';
import { Outlet, useLocation } from 'react-router';
import { NAVIGATION } from '@/config/navigation';
import { translate } from '@/locales/translate';

export default function LayoutMain() {
  const section = useLocation().pathname.split('/')[1] ?? '';

  return (
    <Layout className="min-h-dvh!">
      <Layout.Sider theme="light" width={232} className="border-r border-(--app-border)">
        <div className="px-6 py-5 text-base font-semibold text-(--app-primary)">{translate('common', 'app_name')}</div>
        <Menu mode="inline" selectedKeys={[section]} items={NAVIGATION} className="border-none!" />
      </Layout.Sider>
      <Layout.Content className="min-w-0 p-8">
        <Outlet />
      </Layout.Content>
    </Layout>
  );
}
