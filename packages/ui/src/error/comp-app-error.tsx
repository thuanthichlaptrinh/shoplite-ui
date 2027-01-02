import { ApiError } from '@repo/api';
import { useLocale } from '@repo/shared';
import { Result } from 'antd';
import { CompButton } from '../button/comp-button';
import { translateUi } from '../locales/texts';

/** Takes the place of the whole page when it cannot be shown. */
export function CompAppError({ error }: { error: unknown }) {
  useLocale();
  const isOffline = error instanceof ApiError && error.code === 'NETWORK_ERROR';

  return (
    <Result
      status={isOffline ? 'warning' : 'error'}
      title={translateUi('common', isOffline ? 'offline' : 'crashed')}
      subTitle={isOffline ? translateUi('common', 'offline_hint') : undefined}
      extra={<CompButton onClick={() => window.location.reload()}>{translateUi('common', 'retry')}</CompButton>}
    />
  );
}
