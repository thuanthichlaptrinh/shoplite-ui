import { AppstoreOutlined } from '@ant-design/icons';
import type { MenuProps } from 'antd';
import { Link } from 'react-router';
import { translate } from '@/locales/translate';

/** `key` is the first segment of the path. */
export const NAVIGATION: MenuProps['items'] = [
  {
    key: 'categories',
    icon: <AppstoreOutlined />,
    label: <Link to="/categories">{translate('category', 'title')}</Link>,
  },
];
