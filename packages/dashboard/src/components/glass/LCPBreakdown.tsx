import React from 'react';

export const LCPBreakdown: React.FC = () => {
  return (
    <div className="glass p-5 flex flex-col gap-4 min-h-[300px]">
      <div className="flex items-center justify-between">
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 600, color: 'var(--cinder-text-1)' }}>
          LCP Detail Breakdown
        </h2>
        <span style={{ fontSize: 11, color: 'var(--cinder-text-3)' }}>Average Phase Times</span>
      </div>

      <div className="flex flex-col gap-6">
        
        {/* Waterfall representation */}
        <div className="relative pt-4">
          
          {/* TTFB */}
          <div className="flex flex-col gap-1 mb-3">
             <div className="flex justify-between text-xs">
               <span className="text-cinder-text-2">Time to First Byte (TTFB)</span>
               <span className="font-mono text-cinder-text-1">520ms</span>
             </div>
             <div className="w-full h-3 rounded-full bg-cinder-surface-2 overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
               <div className="h-full bg-cinder-amber rounded-full" style={{ width: '28%' }} />
             </div>
          </div>

          {/* Load Delay */}
          <div className="flex flex-col gap-1 mb-3">
             <div className="flex justify-between text-xs">
               <span className="text-cinder-text-2">Resource Load Delay</span>
               <span className="font-mono text-cinder-text-1">180ms</span>
             </div>
             <div className="w-full h-3 rounded-full bg-cinder-surface-2 overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
               <div className="h-full bg-[rgba(212,146,74,0.5)] rounded-full" style={{ width: '10%', marginLeft: '28%' }} />
             </div>
          </div>

          {/* Load Time */}
          <div className="flex flex-col gap-1 mb-3">
             <div className="flex justify-between text-xs">
               <span className="text-cinder-text-2">Resource Load Time</span>
               <span className="font-mono text-cinder-text-1">680ms</span>
             </div>
             <div className="w-full h-3 rounded-full bg-cinder-surface-2 overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
               <div className="h-full bg-cinder-indigo rounded-full" style={{ width: '37%', marginLeft: '38%' }} />
             </div>
          </div>

          {/* Render Delay */}
          <div className="flex flex-col gap-1">
             <div className="flex justify-between text-xs">
               <span className="text-cinder-text-2">Element Render Delay</span>
               <span className="font-mono text-cinder-sage font-bold">460ms (Total LCP: 1.84s)</span>
             </div>
             <div className="w-full h-3 rounded-full bg-cinder-surface-2 overflow-hidden shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
               <div className="h-full bg-cinder-sage rounded-full" style={{ width: '25%', marginLeft: '75%' }} />
             </div>
          </div>

        </div>

        {/* Top LCP Elements */}
        <div className="mt-2">
           <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--cinder-text-1)', marginBottom: 12 }}>Top LCP Elements</h3>
           <div className="flex flex-col gap-2">
             <div className="bg-cinder-surface p-3 rounded-lg border border-cinder-border flex justify-between items-center">
               <code className="text-xs text-cinder-amber truncate max-w-[200px] lg:max-w-[300px]">img.hero-banner-main</code>
               <span className="font-mono text-xs text-cinder-text-3">42% of sessions</span>
             </div>
             <div className="bg-cinder-surface p-3 rounded-lg border border-cinder-border flex justify-between items-center">
               <code className="text-xs text-cinder-indigo truncate max-w-[200px] lg:max-w-[300px]">h1.product-title</code>
               <span className="font-mono text-xs text-cinder-text-3">28% of sessions</span>
             </div>
           </div>
        </div>

      </div>
    </div>
  );
};
