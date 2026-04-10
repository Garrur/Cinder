import React, { useState } from 'react';
import { ChevronDown, Calendar, RefreshCw } from 'lucide-react';
import { MOCK_APPS } from '../../data/mockData';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

const DATE_RANGES = [
  { label: 'Last 1h', value: '1h' },
  { label: 'Last 24h', value: '24h' },
  { label: 'Last 7d', value: '7d' },
  { label: 'Last 30d', value: '30d' },
];

export const TopBar: React.FC<TopBarProps> = ({ title, subtitle }) => {
  const [selectedApp, setSelectedApp] = useState(MOCK_APPS[0].id);
  const [dateRange, setDateRange] = useState('24h');
  const selectedAppData = MOCK_APPS.find((a) => a.id === selectedApp);

  return (
    <header className="flex items-center justify-between px-6 py-3 border-b"
      style={{
        background: 'var(--cinder-surface)',
        borderColor: 'var(--cinder-border)',
        minHeight: 56,
      }}
    >
      {/* Left: title */}
      <div>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 600, color: 'var(--cinder-text-1)' }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: 12, color: 'var(--cinder-text-3)', marginTop: 1 }}>{subtitle}</p>
        )}
      </div>

      {/* Right: controls */}
      <div className="flex items-center gap-3">
        {/* App selector */}
        <div className="relative">
          <select
            className="cinder-select pr-8 text-xs"
            value={selectedApp}
            onChange={(e) => setSelectedApp(e.target.value)}
            style={{ minWidth: 160, paddingRight: 28 }}
          >
            {MOCK_APPS.map((app) => (
              <option key={app.id} value={app.id}>
                {app.name} ({app.environment})
              </option>
            ))}
          </select>
        </div>

        {/* Date range */}
        <div className="flex gap-1">
          {DATE_RANGES.map((range) => (
            <button
              key={range.value}
              className={`neu-chip ${dateRange === range.value ? 'active' : ''}`}
              onClick={() => setDateRange(range.value)}
            >
              {range.label}
            </button>
          ))}
        </div>

        {/* Live dot */}
        <div className="flex items-center gap-2">
          <span className="status-dot live" />
          <span style={{ fontSize: 11, color: 'var(--cinder-text-3)', fontFamily: 'JetBrains Mono, monospace' }}>
            LIVE
          </span>
        </div>

        {/* Refresh */}
        <button className="neu-btn" style={{ padding: '6px 10px', minHeight: 32 }}>
          <RefreshCw size={14} />
        </button>
      </div>
    </header>
  );
};
