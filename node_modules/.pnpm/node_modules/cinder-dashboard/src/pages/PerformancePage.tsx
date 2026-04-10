import React, { useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { VitalsTimelineChart } from '../components/glass/VitalsTimelineChart';
import { LCPBreakdown } from '../components/glass/LCPBreakdown';
import { MOCK_PERCENTILES } from '../data/mockData';

const PERCENTILE_KEYS = ['p50', 'p75', 'p95', 'p99'] as const;
type PercentileKey = typeof PERCENTILE_KEYS[number];

export const PerformancePage: React.FC = () => {
  const [activePercentile, setActivePercentile] = useState<PercentileKey>('p75');

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar title="Performance" subtitle="acme-frontend · production" />

      <main className="flex-1 p-6 overflow-y-auto flex flex-col gap-6">
        
        {/* Top Controls */}
        <div className="flex justify-between items-center">
           <div className="flex bg-cinder-surface p-1 rounded-xl border border-cinder-border" style={{ boxShadow: 'var(--neu-shadow-in)' }}>
             {PERCENTILE_KEYS.map(p => (
               <button
                 key={p}
                 onClick={() => setActivePercentile(p)}
                 className={`px-4 py-1.5 text-xs font-mono font-medium rounded-lg transition-all ${
                   activePercentile === p 
                     ? 'bg-cinder-surface-2 text-cinder-text-1 shadow-md border border-cinder-border' 
                     : 'text-cinder-text-3 hover:text-cinder-text-2 border border-transparent'
                 }`}
               >
                 {p.toUpperCase()}
               </button>
             ))}
           </div>
        </div>

        {/* Metrics Overview Cards (based on active percentile) */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
           {Object.entries(MOCK_PERCENTILES).map(([metric, data]) => (
             <div key={metric} className="glass p-4 flex flex-col gap-2 relative overflow-hidden group">
               {/* Hover Glow */}
               <div className="absolute -inset-4 bg-white opacity-0 group-hover:opacity-[0.02] transition-opacity blur-xl rounded-full" />
               
               <div className="flex justify-between items-center relative z-10">
                 <span className="text-xs font-medium text-cinder-text-3">{metric}</span>
                 <span className="font-mono text-[10px] text-cinder-text-3/50">{data.count.toLocaleString()} samples</span>
               </div>
               
               <div className="flex items-end gap-1 relative z-10">
                 <span className="font-mono text-2xl font-semibold transition-all" style={{ 
                   color: metric === 'LCP' ? 'var(--cinder-sage)' : 
                          metric === 'INP' ? 'var(--cinder-indigo)' : 
                          metric === 'CLS' ? 'var(--cinder-amber)' : 'var(--cinder-text-1)' 
                 }}>
                   {metric !== 'CLS' ? data[activePercentile] : data[activePercentile].toFixed(3)}
                 </span>
                 <span className="font-mono text-xs text-cinder-text-3 mb-1">
                   {metric !== 'CLS' ? 'ms' : ''}
                 </span>
               </div>
             </div>
           ))}
        </div>

        {/* Main Charts Area */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
           <VitalsTimelineChart />
           <LCPBreakdown />
        </div>

      </main>
    </div>
  );
};
