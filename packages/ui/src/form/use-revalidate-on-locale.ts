import { useLocale } from '@repo/shared';
import type { FormInstance } from 'antd';
import { useEffect } from 'react';

/** antd keeps an error as the text it had when it appeared. Checks those fields again in the new language. */
export function useRevalidateOnLocale(form: FormInstance): void {
  const locale = useLocale();

  useEffect(() => {
    const names = form
      .getFieldsError()
      .filter((field) => field.errors.length > 0)
      .map((field) => field.name);
    if (names.length > 0) {
      // Still invalid is the expected outcome, and antd already shows it.
      form.validateFields(names).catch(() => undefined);
    }
  }, [form, locale]);
}
