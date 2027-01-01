import { CompNotFoundPage } from '@repo/ui';
import { translate } from '@/locales/translate';

export default function NotFoundPage() {
  return <CompNotFoundPage homeLabel={translate('common', 'back_home')} />;
}
