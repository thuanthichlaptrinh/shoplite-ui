import { useLocale } from '@repo/shared';
import { Outlet } from 'react-router';
import { CompFooter } from '@/components/layouts/comp-footer';
import { CompHeader } from '@/components/layouts/comp-header';

export default function LayoutMain() {
  useLocale();
  return (
    <div className="flex min-h-dvh flex-col">
      <CompHeader />
      <main className="mx-auto w-full min-h-dvh max-w-300 flex-1 px-2 sm:px-4 xl:px-0">
        <Outlet />
      </main>
      <CompFooter />
    </div>
  );
}
