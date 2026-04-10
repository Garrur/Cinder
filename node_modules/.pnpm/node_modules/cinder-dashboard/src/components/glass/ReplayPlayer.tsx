import React, { useState } from 'react';
import { Play, Pause, SkipBack, FastForward, SkipForward } from 'lucide-react';

interface ReplayPlayerProps {
  events: any[];
}

export const ReplayPlayer: React.FC<ReplayPlayerProps> = ({ events }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(30); // Mock progress %

  const speeds = [0.5, 1, 2, 4];

  return (
    <div className="glass flex flex-col h-full overflow-hidden" style={{ borderRadius: 16 }}>
      
      {/* Player Canvas (Mock rrweb container) */}
      <div className="flex-1 bg-cinder-bg relative flex flex-col items-center justify-center border-b border-cinder-border">
        {/* Placeholder for rrweb-player */}
        <div style={{ color: 'var(--cinder-text-3)', fontFamily: 'JetBrains Mono, monospace', fontSize: 13 }} className="mb-4">
          [ rrweb canvas ]
        </div>
        <div style={{ 
          width: 800, height: 450, 
          border: '1px solid var(--cinder-border-hi)', 
          borderRadius: 8,
          background: 'var(--cinder-surface)'
        }}>
           {/* Fake content outline */}
           <div className="w-full h-12 border-b border-cinder-border flex items-center px-4 gap-2">
             <div className="w-4 h-4 rounded-full bg-cinder-text-3 opacity-30" />
             <div className="w-32 h-4 rounded bg-cinder-text-3 opacity-20" />
           </div>
           <div className="p-8 flex flex-col gap-4">
             <div className="w-64 h-8 rounded bg-cinder-text-3 opacity-20" />
             <div className="w-full h-4 rounded bg-cinder-text-3 opacity-10" />
             <div className="w-3/4 h-4 rounded bg-cinder-text-3 opacity-10" />
             <div className="w-1/2 h-4 rounded bg-cinder-text-3 opacity-10" />
             
             {/* Fake error location */}
             <div className="w-48 h-12 rounded mt-8" style={{ border: '1px solid var(--cinder-ember)', background: 'rgba(232, 98, 42, 0.1)' }} />
           </div>
        </div>

        {/* Floating timestamp mock */}
        <div className="absolute top-4 right-4 glass px-3 py-1" style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
          00:01:24.500
        </div>
      </div>

      {/* Controls Bar */}
      <div className="p-4 flex flex-col gap-4 bg-cinder-surface-2">
        {/* Scrubber */}
        <div className="relative h-6 flex items-center group cursor-pointer">
          <div className="w-full h-2 rounded-full" style={{ background: 'var(--cinder-border)', boxShadow: 'var(--neu-shadow-in)' }}>
            <div 
              className="h-full rounded-full transition-all" 
              style={{ width: `${progress}%`, background: 'var(--cinder-ember)' }} 
            />
          </div>
          {/* Handle */}
          <div 
            className="absolute h-4 w-4 rounded-full bg-cinder-text-1 shadow-md transition-all group-hover:scale-125" 
            style={{ left: `calc(${progress}% - 8px)` }}
          />
          
          {/* Event Markers overlay */}
          <div className="absolute inset-0 w-full h-full pointer-events-none">
            <div className="absolute top-1/2 -translate-y-1/2 w-1.5 h-3 rounded-sm" style={{ background: 'var(--cinder-amber)', left: '15%' }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-1.5 h-3 rounded-sm" style={{ background: 'var(--cinder-indigo)', left: '28%' }} />
            <div className="absolute top-1/2 -translate-y-1/2 w-1.5 h-4 rounded-sm ember-glow" style={{ background: 'var(--cinder-ember)', left: '45%' }} />
          </div>
        </div>

        {/* Buttons & Info */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button className="text-cinder-text-2 hover:text-cinder-text-1 transition-colors">
              <SkipBack size={18} fill="currentColor" />
            </button>
            <button 
              className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${isPlaying ? 'neu pressed text-cinder-ember' : 'neu text-cinder-text-1'}`}
              onClick={() => setIsPlaying(!isPlaying)}
            >
              {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-1" />}
            </button>
            <button className="text-cinder-text-2 hover:text-cinder-text-1 transition-colors">
              <FastForward size={18} fill="currentColor" />
            </button>
            <button className="text-cinder-text-2 hover:text-cinder-text-1 transition-colors">
              <SkipForward size={18} fill="currentColor" />
            </button>
            <span style={{ fontSize: 12, fontFamily: 'JetBrains Mono, monospace', color: 'var(--cinder-text-2)', marginLeft: 8 }}>
              01:24 / 04:32
            </span>
          </div>

          <div className="flex items-center bg-cinder-surface rounded-full p-1 border border-cinder-border" style={{ boxShadow: 'var(--neu-shadow-in)' }}>
            {speeds.map(s => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={`px-3 py-1 text-xs font-mono font-medium rounded-full transition-all ${speed === s ? 'neu text-cinder-sage' : 'text-cinder-text-3 hover:text-cinder-text-1 border border-transparent hover:border-cinder-border-hi'}`}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
