import React from 'react';
import { AlertTriangle, TrendingUp, Activity, Timer } from 'lucide-react';
import { MetricCard } from '../glass/GlassCard';
import { MOCK_STATS } from '../../data/mockData';

export const HeroMetrics: React.FC<{ isLoading?: boolean }> = ({ isLoading = false }) => {
  const metrics = [
    {
      label: 'Total Errors',
      value: MOCK_STATS.totalErrors.toLocaleString(),
      delta: 47,
      deltaLabel: 'vs yesterday',
      icon: <AlertTriangle size={16} />,
      color: 'var(--cinder-ember)',
    },
    {
      label: 'Error Rate',
      value: (MOCK_STATS.errorRate * 100).toFixed(2),
      unit: '%',
      delta: -0.3,
      deltaLabel: 'vs yesterday',
      icon: <TrendingUp size={16} />,
      color: 'var(--cinder-amber)',
    },
    {
      label: 'Avg LCP',
      value: MOCK_STATS.avgLCP.toLocaleString(),
      unit: 'ms',
      delta: -120,
      deltaLabel: 'vs yesterday',
      icon: <Activity size={16} />,
      color: 'var(--cinder-indigo)',
    },
    {
      label: 'Apdex Score',
      value: MOCK_STATS.apdex.toFixed(2),
      delta: 0.02,
      deltaLabel: 'vs yesterday',
      icon: <Timer size={16} />,
      color: 'var(--cinder-sage)',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {metrics.map((m) => (
        <MetricCard key={m.label} {...m} isLoading={isLoading} />
      ))}
    </div>
  );
};
