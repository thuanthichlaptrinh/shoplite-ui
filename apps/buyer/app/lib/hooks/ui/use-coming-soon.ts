import { App } from 'antd';
import { translate } from '@/locales/translate';

/** For controls whose feature is planned: say so instead of doing nothing. */
export function useComingSoon() {
  const { message } = App.useApp();
  return () => {
    message.info(translate('common', 'coming_soon'));
  };
}
