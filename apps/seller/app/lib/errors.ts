import { createErrorHelpers } from '@repo/ui';
import { translateError } from '@/locales/translate';

export const { applyFormError, getErrorMessage } = createErrorHelpers(translateError);
