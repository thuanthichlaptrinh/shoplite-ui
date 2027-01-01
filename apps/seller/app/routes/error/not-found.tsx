import { useLocale } from '@repo/shared';
import { Result } from 'antd';
import { Link } from 'react-router';
import { translate } from '@/locales/translate';

export default function NotFoundPage() {
  useLocale();
  return (
    <Result
      status="404"
      title={translate('common', 'not_found')}
      extra={<Link to="/">{translate('common', 'back_home')}</Link>}
    />
  );
}
