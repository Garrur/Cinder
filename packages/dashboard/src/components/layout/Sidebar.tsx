import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Bug,
  Play,
  Gauge,
  Settings,
  Flame,
  Zap,
} from 'lucide-react';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Overview', exact: true },
  { to: '/dashboard/errors', icon: Bug, label: 'Errors' },
  { to: '/dashboard/replay', icon: Play, label: 'Replay' },
  { to: '/dashboard/performance', icon: Gauge, label: 'Performance' },
  { to: '/dashboard/settings', icon: Settings, label: 'Settings' },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="fixed left-0 top-0 bottom-0 w-16 flex flex-col items-center py-4 gap-2 z-50"
      style={{ background: 'var(--cinder-surface)', borderRight: '1px solid var(--cinder-border)' }}
    >
      {/* Logo */}
      <div className="mb-4 w-10 h-10 flex items-center justify-center rounded-xl"
        style={{ background: 'rgba(232, 98, 42, 0.15)', border: '1px solid rgba(232, 98, 42, 0.3)' }}
      >
        <Flame size={20} color="var(--cinder-ember)" />
      </div>

      {/* Nav items */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(({ to, icon: Icon, label, exact }) => (
          <NavLink
            key={to}
            to={to}
            end={exact}
            title={label}
            className={({ isActive }) =>
              `group relative w-10 h-10 flex items-center justify-center rounded-xl transition-all duration-150 ${
                isActive ? 'neu pressed' : 'neu'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon
                  size={18}
                  color={isActive ? 'var(--cinder-ember)' : 'var(--cinder-text-3)'}
                  strokeWidth={isActive ? 2 : 1.5}
                />
                {/* Tooltip */}
                <span className="absolute left-14 z-50 hidden group-hover:flex items-center px-2 py-1 rounded-lg text-xs whitespace-nowrap pointer-events-none"
                  style={{
                    background: 'var(--cinder-surface-2)',
                    border: '1px solid var(--cinder-border)',
                    color: 'var(--cinder-text-1)',
                    fontFamily: 'Inter, sans-serif',
                  }}
                >
                  {label}
                </span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Version */}
      <div className="flex flex-col items-center gap-1">
        <Zap size={12} color="var(--cinder-text-3)" />
        <span style={{ fontSize: '9px', color: 'var(--cinder-text-3)', fontFamily: 'JetBrains Mono, monospace' }}>
          v1.0
        </span>
      </div>
    </aside>
  );
};
