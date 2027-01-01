import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { getLocale, subscribeLocale } from '../i18n/locale';

// Names of days and months inside antd's calendars.
dayjs.locale(getLocale());
subscribeLocale(() => dayjs.locale(getLocale()));

const DATE = { vi: 'DD/MM/YYYY', en: 'MMM D, YYYY' };
const DAY = { vi: 'DD/MM', en: 'MMM D' };

export const formatDate = (value: string): string => dayjs(value).format(DATE[getLocale()]);
export const formatDateTime = (value: string): string => dayjs(value).format(`${DATE[getLocale()]} HH:mm`);
/** Short form for chart axes. */
export const formatDay = (value: string): string => dayjs(value).format(DAY[getLocale()]);
