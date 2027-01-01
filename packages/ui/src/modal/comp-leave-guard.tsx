import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { translateUi } from '../locales/texts';
import { CompModal } from './comp-modal';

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
    <CompModal
      danger
      open={blocker.state === 'blocked'}
      title={translateUi('leave', 'title')}
      okText={translateUi('leave', 'ok')}
      cancelText={translateUi('leave', 'stay')}
      onOk={() => blocker.proceed?.()}
      onCancel={() => blocker.reset?.()}
    >
      {translateUi('leave', 'text')}
    </CompModal>
  );
}
