import React, { useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { ReplayPlayer } from '../components/glass/ReplayPlayer';
import { MOCK_SESSIONS, MOCK_EVENTS } from '../data/mockData';
import { MousePointer2, Settings2, ShieldAlert, Monitor, Activity } from 'lucide-react';
import { format } from 'date-fns';

export const ReplayPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'events' | 'console' | 'network'>('events');
  const session = MOCK_SESSIONS[0]; // mock selected session

  return (
    <div className="flex flex-col h-screen">
      <TopBar title="Session Replay" subtitle={`${session.id} · alex@acme.io`} />

      <main className="flex-1 p-6 overflow-hidden flex gap-6">
        
        {/* Main Player Column */}
        <div className="flex-1 flex flex-col min-w-0">
          <ReplayPlayer events={MOCK_EVENTS} />
        </div>

        {/* Side Panel */}
        <div className="w-[380px] flex flex-col gap-6 overflow-y-auto pr-2">
          
          {/* User Info Card */}
          <div className="glass p-4">
            <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--cinder-text-1)', marginBottom: 12 }}>Session Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-cinder-text-3">User Email</span>
                <span className="font-medium">{session.user.email}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-cinder-text-3">Duration</span>
                <span className="font-mono">{(session.duration / 60000).toFixed(1)}m</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-cinder-text-3">Environment</span>
                <span className="font-mono text-cinder-amber">{session.environment}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-t border-cinder-border pt-3">
                <span className="text-cinder-text-3">OS / Browser</span>
                <span className="flex items-center gap-2"><Monitor size={14} className="text-cinder-text-2"/> macOS · Chrome</span>
              </div>
            </div>
          </div>

          {/* Vitals Mini */}
          <div className="glass p-4 flex justify-between">
             <div className="flex flex-col gap-1 items-center">
               <span className="text-[10px] uppercase text-cinder-text-3 tracking-widest">LCP</span>
               <span className="font-mono text-sm text-cinder-sage bg-cinder-sage/10 px-2 py-0.5 rounded">1.2s</span>
             </div>
             <div className="flex flex-col gap-1 items-center">
               <span className="text-[10px] uppercase text-cinder-text-3 tracking-widest">INP</span>
               <span className="font-mono text-sm text-cinder-sage bg-cinder-sage/10 px-2 py-0.5 rounded">140ms</span>
             </div>
             <div className="flex flex-col gap-1 items-center">
               <span className="text-[10px] uppercase text-cinder-text-3 tracking-widest">CLS</span>
               <span className="font-mono text-sm text-cinder-amber bg-cinder-amber/10 px-2 py-0.5 rounded">0.12</span>
             </div>
          </div>

          {/* Timeline Drawer / List */}
          <div className="glass flex-1 flex flex-col min-h-[400px]">
            {/* Tabs */}
            <div className="flex border-b border-cinder-border px-2 pt-2">
              {[
                { id: 'events', label: 'All Events', icon: MousePointer2 },
                { id: 'console', label: 'Console', icon: Settings2 },
                { id: 'network', label: 'Network', icon: Activity },
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id as any)}
                  className={`flex items-center gap-2 px-3 py-2 text-xs font-medium border-b-2 transition-colors ${activeTab === t.id ? 'border-cinder-text-1 text-cinder-text-1' : 'border-transparent text-cinder-text-3 hover:text-cinder-text-2'}`}
                >
                  <t.icon size={14} /> {t.label}
                </button>
              ))}
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-1">
              {MOCK_EVENTS.map(evt => (
                <div key={evt.id} className="group flex items-start gap-3 p-2 rounded-lg hover:bg-white/[0.02] cursor-pointer transition-colors border border-transparent hover:border-cinder-border">
                  <div className="font-mono text-[10px] text-cinder-text-3 mt-1 shrink-0 w-[45px]">
                    01:24
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                       {evt.type === 'error' && <ShieldAlert size={12} className="text-cinder-ember flex-shrink-0" />}
                       {evt.type === 'network' && <Activity size={12} className="text-cinder-indigo flex-shrink-0" />}
                       {evt.type === 'custom' && <MousePointer2 size={12} className="text-cinder-text-3 flex-shrink-0" />}
                       
                       <span className="text-xs font-medium text-cinder-text-1 truncate break-all">
                         {evt.type === 'error' ? evt.error?.value : evt.type === 'network' ? 'GET /api/v2/products' : 'User Click'}
                       </span>
                    </div>
                    {evt.type === 'error' && (
                      <div className="font-mono text-[10px] text-cinder-amber mt-1 bg-cinder-surface p-1 rounded border border-cinder-border overflow-hidden truncate">
                        {evt.error?.type}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
