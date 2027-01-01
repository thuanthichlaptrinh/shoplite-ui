import { useLocale } from '@repo/shared';
import { Result } from 'antd';
import { Link } from 'react-router';
import { translateUi } from '../locales/texts';

type CompNotFoundPageProps = {
  /** Only when "/" is not called home in this app. */
  homeLabel?: string;
};

export function CompNotFoundPage({ homeLabel }: CompNotFoundPageProps) {
  useLocale();
  return (
    <Result
      status="404"
      title={translateUi('common', 'not_found')}
      extra={<Link to="/">{homeLabel ?? translateUi('common', 'back_home')}</Link>}
    />
  );
}
