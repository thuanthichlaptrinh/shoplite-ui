import { Result } from 'antd';
import { CompButton } from '../button/comp-button';
import { translateUi } from '../locales/texts';

/** Takes the place of what could not be loaded. */
export function CompLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <Result
      status="warning"
      title={translateUi('common', 'load_failed')}
      extra={<CompButton onClick={onRetry}>{translateUi('common', 'retry')}</CompButton>}
    />
  );
}
