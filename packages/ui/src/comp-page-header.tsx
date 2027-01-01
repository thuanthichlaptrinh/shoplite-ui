import type { ReactNode } from 'react';

type CompPageHeaderProps = {
  title: string;
  actions?: ReactNode;
};

export function CompPageHeader({ title, actions }: CompPageHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-4">
      <h1 className="text-xl font-semibold text-(--app-text-strong)">{title}</h1>
      {actions}
    </header>
  );
}
