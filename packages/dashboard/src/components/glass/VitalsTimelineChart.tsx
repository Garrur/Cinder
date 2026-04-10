import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { MOCK_VITALS_OVER_TIME } from '../../data/mockData';
import { format, parseISO } from 'date-fns';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="tooltip flex flex-col gap-1 p-2" style={{ minWidth: 140 }}>
      <div style={{ color: 'var(--cinder-text-3)', fontSize: 11, marginBottom: 4 }}>
        {format(parseISO(label), 'MMM dd, yyyy')}
      </div>
      {payload.map((p: any) => (
        <div key={p.dataKey} className="flex items-center justify-between">
          <span style={{ fontSize: 11, color: p.color, fontWeight: 500 }}>{p.name}</span>
          <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--cinder-text-1)', fontWeight: 600 }}>
             {Math.round(p.value)} {p.dataKey !== 'CLS' ? 'ms' : ''}
          </span>
        </div>
      ))}
    </div>
  );
};

export const VitalsTimelineChart: React.FC = () => {
  return (
    <div className="glass p-5 flex flex-col h-full min-h-[300px]">
      <div className="flex items-center justify-between mb-2">
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 600, color: 'var(--cinder-text-1)' }}>
          Vitals Trend
        </h2>
      </div>
      <ResponsiveContainer width="100%" height="100%" minHeight={250}>
        <LineChart data={MOCK_VITALS_OVER_TIME} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(58, 54, 48, 0.5)" vertical={false} />
          <XAxis 
            dataKey="date" 
            tickFormatter={(val) => format(parseISO(val), 'MMM dd')}
            tick={{ fill: 'var(--cinder-text-3)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={false} tickLine={false}
          />
          <YAxis 
            tick={{ fill: 'var(--cinder-text-3)', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
            axisLine={false} tickLine={false}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: 11, paddingTop: 10 }} iconType="circle" iconSize={8} />
          <Line type="monotone" name="LCP (ms)" dataKey="LCP" stroke="var(--cinder-sage)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          <Line type="monotone" name="INP (ms)" dataKey="INP" stroke="var(--cinder-indigo)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          <Line type="monotone" name="TTFB (ms)" dataKey="TTFB" stroke="var(--cinder-amber)" strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
