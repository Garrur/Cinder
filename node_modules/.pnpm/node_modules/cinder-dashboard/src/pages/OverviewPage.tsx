import React, { useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { HeroMetrics } from '../components/glass/HeroMetrics';
import { ErrorChart } from '../components/glass/ErrorChart';
import { VitalsHeatmap } from '../components/glass/VitalsHeatmap';
import { TopErrorsTable } from '../components/flat/TopErrorsTable';
import { MOCK_STATS } from '../data/mockData';
import { Activity, Users, Zap } from 'lucide-react';

export const OverviewPage: React.FC = () => {
  const [loading] = useState(false);

  return (
    <div className="flex flex-col min-h-screen">
      <TopBar title="Overview" subtitle="acme-frontend · production" />

      <main className="flex-1 p-6 overflow-auto" style={{ gap: 24, display: 'flex', flexDirection: 'column' }}>

        {/* Secondary stats row */}
        <div className="flex gap-4 flex-wrap">
          <div className="glass px-4 py-3 flex items-center gap-3" style={{ minWidth: 160 }}>
            <Users size={16} color="var(--cinder-text-3)" />
            <div>
              <div className="metric-value" style={{ fontSize: 18, color: 'var(--cinder-indigo)' }}>
                {MOCK_STATS.sessions.toLocaleString()}
              </div>
              <div style={{ fontSize: 10, color: 'var(--cinder-text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Sessions
              </div>
            </div>
          </div>
          <div className="glass px-4 py-3 flex items-center gap-3" style={{ minWidth: 160 }}>
            <Zap size={16} color="var(--cinder-text-3)" />
            <div>
              <div className="metric-value" style={{ fontSize: 18, color: 'var(--cinder-amber)' }}>
                v2.4.1
              </div>
              <div style={{ fontSize: 10, color: 'var(--cinder-text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Release
              </div>
            </div>
          </div>
          <div className="glass px-4 py-3 flex items-center gap-3" style={{ minWidth: 160 }}>
            <Activity size={16} color="var(--cinder-text-3)" />
            <div>
              <div className="metric-value" style={{ fontSize: 18, color: 'var(--cinder-sage)' }}>
                98.2%
              </div>
              <div style={{ fontSize: 10, color: 'var(--cinder-text-3)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Uptime
              </div>
            </div>
          </div>
        </div>

        {/* Hero metric cards */}
        <HeroMetrics isLoading={loading} />

        {/* Error chart */}
        <ErrorChart isLoading={loading} />

        {/* Vitals heatmap + Top errors grid */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <VitalsHeatmap isLoading={loading} />
          <TopErrorsTable isLoading={loading} />
        </div>
      </main>
    </div>
  );
};
