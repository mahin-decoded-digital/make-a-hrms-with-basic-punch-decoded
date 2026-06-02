import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Clock,
  CalendarDays,
  Users,
  BarChart2,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/', icon: <LayoutDashboard size={18} /> },
  { label: 'Punch Log', path: '/log', icon: <Clock size={18} /> },
  { label: 'Leaves', path: '/leaves', icon: <CalendarDays size={18} /> },
  { label: 'Directory', path: '/directory', icon: <Users size={18} /> },
  { label: 'Analytics', path: '/analytics', icon: <BarChart2 size={18} /> },
];

interface AppShellProps {
  children: React.ReactNode;
}

/* Thin wrapper so the tooltip can respond to group-hover on the link */
function SidebarNavItem({
  item,
  collapsed,
}: {
  item: NavItem;
  collapsed: boolean;
}) {
  return (
    <div className="relative group">
      <NavLink
        to={item.path}
        end={item.path === '/'}
        className={({ isActive }) =>
          cn(
            'flex items-center rounded-md text-sm font-medium transition-all duration-200',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            collapsed
              ? 'justify-center w-10 h-10 mx-auto'
              : 'gap-3 px-3 py-2.5 w-full',
            isActive
              ? 'bg-primary/15 text-primary font-semibold'
              : 'text-muted-foreground hover:text-foreground hover:bg-primary/8'
          )
        }
      >
        {/* Icon — always visible */}
        <span className="shrink-0">{item.icon}</span>

        {/* Label — slides away when collapsed */}
        <span
          className={cn(
            'overflow-hidden whitespace-nowrap transition-all duration-300',
            collapsed ? 'w-0 opacity-0 absolute' : 'w-auto opacity-100 relative'
          )}
        >
          {item.label}
        </span>
      </NavLink>

      {/* Tooltip shown on hover when sidebar is collapsed */}
      {collapsed && (
        <span
          className={cn(
            'pointer-events-none absolute left-full top-1/2 -translate-y-1/2 ml-3 z-50',
            'rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap',
            'bg-popover text-popover-foreground border border-border shadow-lg',
            'opacity-0 group-hover:opacity-100',
            'translate-x-1 group-hover:translate-x-0',
            'transition-all duration-150'
          )}
        >
          {item.label}
        </span>
      )}
    </div>
  );
}

export function AppShell({ children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-background">
      {/* ── Mobile top bar ─────────────────────────────────── */}
      <header className="flex md:hidden items-center justify-between px-4 py-3 border-b border-primary/20 bg-muted/60">
        <span className="font-[family-name:var(--font-display)] font-semibold text-lg text-primary">
          WorkSync
        </span>
        <button
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          className="p-2 rounded-md text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* ── Mobile nav drawer ──────────────────────────────── */}
      {mobileOpen && (
        <nav className="md:hidden flex flex-col border-b border-primary/20 bg-muted/60">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              onClick={closeMobile}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-5 py-3 text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'text-primary bg-primary/10 border-l-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-primary/5'
                )
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>
      )}

      {/* ── Desktop sidebar ────────────────────────────────── */}
      <aside
        className={cn(
          'hidden md:flex flex-col shrink-0 min-h-screen border-r border-primary/20 bg-muted/60',
          'transition-all duration-300 ease-in-out overflow-hidden',
          collapsed ? 'w-[60px]' : 'w-56'
        )}
      >
        {/* Brand header + collapse toggle */}
        <div
          className={cn(
            'flex items-center border-b border-primary/20 transition-all duration-300',
            collapsed ? 'justify-center py-[18px] px-2' : 'justify-between px-5 py-5'
          )}
        >
          {/* Brand wordmark — fades + collapses */}
          <div
            className={cn(
              'transition-all duration-300 overflow-hidden',
              collapsed ? 'w-0 opacity-0 pointer-events-none' : 'w-auto opacity-100'
            )}
          >
            <span className="font-[family-name:var(--font-display)] font-semibold text-xl tracking-tight text-primary whitespace-nowrap block">
              WorkSync
            </span>
            <p className="text-xs text-muted-foreground mt-0.5 whitespace-nowrap">
              Your work companion
            </p>
          </div>

          {/* Collapse / expand button */}
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'flex items-center justify-center rounded-md transition-colors duration-150 shrink-0',
              'text-muted-foreground hover:text-primary hover:bg-primary/10',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'w-8 h-8'
            )}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Nav items */}
        <nav
          className={cn(
            'flex flex-col py-4 flex-1 transition-all duration-300',
            collapsed ? 'gap-1 px-1 items-center' : 'gap-0.5 px-2'
          )}
        >
          {navItems.map((item) => (
            <SidebarNavItem key={item.path} item={item} collapsed={collapsed} />
          ))}
        </nav>

        {/* Footer tagline — fades out when collapsed */}
        <div
          className={cn(
            'border-t border-primary/15 text-xs text-muted-foreground transition-all duration-300 overflow-hidden',
            collapsed ? 'opacity-0 max-h-0 py-0 px-0' : 'opacity-100 max-h-12 px-5 py-4'
          )}
        >
          <span className="whitespace-nowrap">Keep immaculate notes.</span>
        </div>
      </aside>

      {/* ── Main content ───────────────────────────────────── */}
      <main className="flex-1 flex flex-col overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
