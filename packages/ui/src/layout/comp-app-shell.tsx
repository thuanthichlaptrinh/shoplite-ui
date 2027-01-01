import { cn } from '@repo/shared';
import { Drawer, Tooltip } from 'antd';
import { ChevronLeft, ChevronRight, Menu as MenuIcon, type LucideIcon } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CompLogo } from '../logo/comp-logo';
import { CompButton } from '../button/comp-button';

export type ShellNavItem = {
  to: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
  /** Work waiting behind this entry. Hidden when 0 or absent. */
  count?: number;
};

export type ShellNavGroup = {
  /** Omitted for the first entries, which need no heading. */
  label?: string;
  items: ShellNavItem[];
};

type CompAppShellProps = {
  groups: ShellNavGroup[];
  /** Under the logo: what is being managed, such as the shop. */
  context?: { icon: LucideIcon; title: string; subtitle: string; to: string };
  /** Left part of the top bar, usually a search box. */
  search?: ReactNode;
  /** Right part of the top bar. */
  actions: ReactNode;
  labels: { openMenu: string; collapse: string; expand: string };
  children: ReactNode;
};

/** Frame of the seller and admin sites: a light sidebar with grouped entries, a top bar and the page. */
export function CompAppShell({ groups, context, search, actions, labels, children }: CompAppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const renderSidebar = (isCollapsed: boolean, onNavigate?: () => void) => (
    <>
      <Link to="/" className="flex h-17 shrink-0 items-center px-5 text-(--app-text-strong)" onClick={onNavigate}>
        <CompLogo tone="onSurface" size="small" showName={isCollapsed ? 'never' : 'always'} />
      </Link>
      {context && !isCollapsed ? (
        <Link
          to={context.to}
          onClick={onNavigate}
          className="mx-3 mb-3 flex items-center gap-3 rounded-lg border border-(--app-border) bg-(--app-bg-card) px-3 py-2.5 text-(--app-text-strong) hover:border-(--app-primary) hover:text-(--app-text-strong)"
        >
          <context.icon className="size-5 shrink-0 text-(--app-primary)" />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium">{context.title}</span>
            <span className="block truncate text-xs text-(--app-text-muted)">{context.subtitle}</span>
          </span>
        </Link>
      ) : null}
      <nav className="flex flex-1 flex-col gap-5 overflow-y-auto px-3 pb-6 [scrollbar-width:thin]">
        {groups.map((group) => (
          <div key={group.label ?? 'main'}>
            {group.label && !isCollapsed ? (
              <h2 className="px-3 pb-1.5 text-xs font-medium tracking-wide text-(--app-text-muted) uppercase">
                {group.label}
              </h2>
            ) : null}
            <ul className="flex flex-col gap-0.5">
              {group.items.map(({ to, label, icon: Icon, active, count }) => (
                <li key={to}>
                  <Tooltip title={isCollapsed ? label : null} placement="right">
                    <Link
                      to={to}
                      onClick={onNavigate}
                      aria-label={isCollapsed ? label : undefined}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'relative flex h-10 items-center gap-3 rounded-lg px-3 text-sm',
                        active
                          ? 'bg-(--app-primary-soft) font-medium text-(--app-primary) hover:text-(--app-primary)'
                          : 'text-(--app-text-strong) hover:bg-black/4 hover:text-(--app-text-strong)',
                      )}
                    >
                      <Icon className={cn('size-5 shrink-0', active ? '' : 'text-(--app-text-muted)')} />
                      {isCollapsed ? null : <span className="flex-1 truncate">{label}</span>}
                      {count ? (
                        <span
                          className={cn(
                            'rounded-full bg-(--app-primary) text-center text-xs leading-5 font-medium text-(--app-on-primary)',
                            isCollapsed ? 'absolute top-0 right-0 min-w-4.5 px-1 leading-4.5' : 'min-w-5 px-1.5',
                          )}
                        >
                          {count}
                        </span>
                      ) : null}
                    </Link>
                  </Tooltip>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </>
  );

  return (
    <div className="flex min-h-dvh bg-(--app-bg-body)">
      <aside
        className={cn(
          'sticky top-0 z-30 hidden h-dvh shrink-0 flex-col border-r border-(--app-border) bg-(--app-bg-sidebar) transition-[width] duration-200 lg:flex',
          collapsed ? 'w-19' : 'w-62',
        )}
      >
        {renderSidebar(collapsed)}
        <CompButton
          shape="circle"
          size="small"
          className="absolute! top-5.5 -right-3 z-30"
          aria-label={collapsed ? labels.expand : labels.collapse}
          icon={collapsed ? <ChevronRight className="size-3.5" /> : <ChevronLeft className="size-3.5" />}
          onClick={() => setCollapsed(!collapsed)}
        />
      </aside>
      <Drawer
        open={drawerOpen}
        placement="left"
        size={272}
        closable={false}
        classNames={{ body: 'flex flex-col bg-(--app-bg-sidebar) p-0' }}
        onClose={() => setDrawerOpen(false)}
      >
        {renderSidebar(false, () => setDrawerOpen(false))}
      </Drawer>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-17 shrink-0 items-center gap-3 border-b border-(--app-border) bg-(--app-bg-card) px-4 lg:px-7">
          <CompButton
            type="text"
            className="lg:hidden!"
            icon={<MenuIcon className="size-5" />}
            aria-label={labels.openMenu}
            onClick={() => setDrawerOpen(true)}
          />
          <div className="min-w-0 flex-1">{search}</div>
          {actions}
        </header>
        <main className="flex min-w-0 flex-1 flex-col gap-5 p-4 lg:p-7">{children}</main>
      </div>
    </div>
  );
}
