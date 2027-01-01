import { Alert } from 'antd';
import { translate } from '@/locales/translate';

/** On screens whose API does not exist yet, so nobody takes their numbers for real ones. */
export function CompSampleNotice() {
  return <Alert type="info" title={translate('common', 'sample_data')} />;
}
