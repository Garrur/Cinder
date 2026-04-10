import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { format } from 'date-fns';
import { MOCK_HOURLY_ERRORS } from '../../data/mockData';

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip">
      <div style={{ color: 'var(--cinder-text-3)', fontSize: 11, marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ color: 'var(--cinder-ember)', fontFamily: 'JetBrains Mono, monospace', fontSize: 14, fontWeight: 600 }}>
        {payload[0].value} errors
      </div>
    </div>
  );
};

export const ErrorChart: React.FC<{ isLoading?: boolean }> = ({ isLoading = false }) => {
  const data = MOCK_HOURLY_ERRORS.map((d) => ({
    ...d,
    label: format(new Date(d.timestamp), 'HH:mm'),
  }));

  if (isLoading) {
    return (
      <div className="glass p-5">
        <div className="skeleton h-4 w-32 rounded mb-4" />
        <div className="skeleton rounded" style={{ height: 200 }} />
      </div>
    );
  }

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 600, color: 'var(--cinder-text-1)' }}>
          Errors / Hour
        </h2>
        <span style={{ fontSize: 11, color: 'var(--cinder-text-3)', fontFamily: 'JetBrains Mono, monospace' }}>
          Past 24h
        </span>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="errorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#e8622a" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#e8622a" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="rgba(58, 54, 48, 0.5)"
            vertical={false}
          />
          <XAxis
            dataKey="label"
            tick={{ fill: 'var(--cinder-text-3)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={false}
            tickLine={false}
            interval={3}
          />
          <YAxis
            tick={{ fill: 'var(--cinder-text-3)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="count"
            stroke="#e8622a"
            strokeWidth={1.5}
            fill="url(#errorGradient)"
            dot={false}
            activeDot={{ r: 4, fill: '#e8622a', stroke: 'var(--cinder-bg)', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
