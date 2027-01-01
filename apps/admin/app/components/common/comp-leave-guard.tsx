import { Modal } from 'antd';
import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { translate } from '@/locales/translate';

/** Asks before unsaved changes are lost, inside the app and when the tab is closed. `isDirty` must be stable. */
export function CompLeaveGuard({ isDirty }: { isDirty: () => boolean }) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) => isDirty() && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    const handler = (event: BeforeUnloadEvent) => {
      if (isDirty()) {
        event.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [isDirty]);

  return (
    <Modal
      open={blocker.state === 'blocked'}
      title={translate('role', 'leave_title')}
      okText={translate('role', 'leave_ok')}
      okButtonProps={{ danger: true }}
      cancelText={translate('role', 'leave_cancel')}
      onOk={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    >
      {translate('role', 'leave_text')}
    </Modal>
  );
}
