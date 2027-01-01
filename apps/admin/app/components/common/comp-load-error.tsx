import { CompLoadError as SharedLoadError } from '@repo/ui';
import { translate } from '@/locales/translate';

/** The shared one with this app's texts. */
export function CompLoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <SharedLoadError
      title={translate('common', 'load_failed')}
      retryLabel={translate('common', 'retry')}
      onRetry={onRetry}
    />
  );
}
