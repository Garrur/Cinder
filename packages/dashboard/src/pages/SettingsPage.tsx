import React, { useState } from 'react';
import { TopBar } from '../components/layout/TopBar';
import { Copy, Check, UploadCloud, Users, BellRing, Save } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const snippet = `import { init } from 'cinder-sdk';

init({
  dsn: 'https://ingest.usecinder.io/v1',
  appId: 'app_prod_01',
  environment: 'production',
  release: '2.4.1',
  sampleRate: 1.0,
  sessionReplay: true,
  maskInputs: true
});`;

  const handleCopy = () => {
    navigator.clipboard.writeText(snippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TopBar title="Settings" subtitle="Project Configuration" />

      <main className="flex-1 p-6 overflow-y-auto w-full max-w-5xl mx-auto flex flex-col gap-8 pb-12">
        
        {/* SDK Snippet Section */}
        <section className="glass p-6">
           <div className="mb-6">
             <h2 className="text-lg font-syne font-semibold text-cinder-text-1">SDK Setup</h2>
             <p className="text-sm text-cinder-text-3 mt-1">Copy this snippet to the entry point of your application.</p>
           </div>
           
           <div className="relative group">
             <button
               onClick={handleCopy}
               className="neu-btn absolute top-3 right-3 text-xs"
               style={{ minHeight: 28, padding: '4px 10px' }}
             >
               {copied ? <><Check size={12} className="text-cinder-sage"/> Copied</> : <><Copy size={12}/> Copy Code</>}
             </button>
             <pre className="bg-[#11100f] text-cinder-text-2 text-[13px] leading-relaxed p-4 rounded-xl border border-cinder-border overflow-x-auto font-mono">
               <span className="text-cinder-indigo">import</span> {'{ init }'} <span className="text-cinder-indigo">from</span> <span className="text-cinder-sage">'cinder-sdk'</span>;{'\n\n'}
               <span className="text-cinder-amber">init</span>({'{'}{'\n'}
               {'  '}dsn<span className="text-cinder-text-3">:</span> <span className="text-cinder-sage">'https://ingest.usecinder.io/v1'</span>,{'\n'}
               {'  '}appId<span className="text-cinder-text-3">:</span> <span className="text-cinder-sage">'app_prod_01'</span>,{'\n'}
               {'  '}environment<span className="text-cinder-text-3">:</span> <span className="text-cinder-sage">'production'</span>,{'\n'}
               {'  '}release<span className="text-cinder-text-3">:</span> <span className="text-cinder-sage">'2.4.1'</span>,{'\n'}
               {'  '}sampleRate<span className="text-cinder-text-3">:</span> <span className="text-cinder-indigo">1.0</span>,{'\n'}
               {'  '}sessionReplay<span className="text-cinder-text-3">:</span> <span className="text-cinder-ember">true</span>,{'\n'}
               {'  '}maskInputs<span className="text-cinder-text-3">:</span> <span className="text-cinder-ember">true</span>{'\n'}
               {'}'});
             </pre>
           </div>
        </section>

        {/* Source Maps Section */}
        <section className="glass p-6">
           <div className="mb-6">
             <div className="flex items-center gap-2">
               <h2 className="text-lg font-syne font-semibold text-cinder-text-1">Source Maps</h2>
               <span className="text-[10px] font-mono tracking-wider bg-cinder-indigo/20 text-cinder-indigo px-2 py-0.5 rounded">RECOMMENDED</span>
             </div>
             <p className="text-sm text-cinder-text-3 mt-1">Upload source maps to translate minified stack traces back to your original source code.</p>
           </div>
           
           <div className="drop-zone p-10 flex flex-col items-center justify-center text-center group">
             <div className="w-12 h-12 rounded-full bg-cinder-surface border border-cinder-border flex items-center justify-center mb-4 group-hover:scale-110 group-hover:border-cinder-ember transition-all shadow-[var(--neu-shadow-out)]">
               <UploadCloud size={20} className="text-cinder-text-3 group-hover:text-cinder-ember transition-colors" />
             </div>
             <h3 className="text-sm font-medium text-cinder-text-1">Drag and drop source maps</h3>
             <p className="text-xs text-cinder-text-3 mt-1 mb-4">.map files up to 50MB</p>
             <button className="neu-btn">
               Select Files
             </button>
           </div>
        </section>

        {/* Team & Alerts (Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           
           <section className="glass p-6">
             <div className="mb-6 flex justify-between items-center">
               <div>
                 <h2 className="text-lg font-syne font-semibold text-cinder-text-1">Alerting Rules</h2>
                 <p className="text-sm text-cinder-text-3 mt-1">Manage Slack webhooks and thresholds.</p>
               </div>
               <button className="neu-btn"><BellRing size={14} /> New Rule</button>
             </div>
             
             <div className="space-y-3">
               {[
                 { title: 'High Error Rate', desc: 'Trigger if Error Rate > 5% in 5m', target: '#dev-alerts' },
                 { title: 'LCP Regression', desc: 'Trigger if P75 LCP > 4.0s in 15m', target: '#perf-alerts' },
               ].map((alert, i) => (
                 <div key={i} className="bg-cinder-surface p-3 rounded-xl border border-cinder-border flex justify-between items-center">
                    <div>
                      <div className="text-sm font-medium text-cinder-text-1">{alert.title}</div>
                      <div className="text-xs text-cinder-text-3">{alert.desc}</div>
                    </div>
                    <div className="font-mono text-xs text-cinder-indigo bg-cinder-indigo/10 px-2 py-1 rounded">
                      {alert.target}
                    </div>
                 </div>
               ))}
             </div>
           </section>

           <section className="glass p-6">
             <div className="mb-6 flex justify-between items-center">
               <div>
                 <h2 className="text-lg font-syne font-semibold text-cinder-text-1">Data Retention</h2>
                 <p className="text-sm text-cinder-text-3 mt-1">Configure limits and GDPR deletion.</p>
               </div>
             </div>
             
             <div className="space-y-6">
               <div>
                 <div className="flex justify-between items-center text-sm mb-3">
                   <span className="text-cinder-text-2">Events & Errors</span>
                   <span className="font-mono font-medium">90 Days</span>
                 </div>
                 {/* Neumorphic slider track mock */}
                 <div className="relative h-4 rounded-full bg-cinder-surface border border-cinder-border shadow-[var(--neu-shadow-in)] px-1 flex items-center">
                    <div className="h-2 w-3/4 rounded-full bg-cinder-sage" />
                    <div className="absolute right-1/4 translate-x-1/2 w-4 h-4 bg-cinder-text-1 rounded-full shadow-md" />
                 </div>
                 <div className="flex justify-between text-[10px] text-cinder-text-3 mt-2 font-mono">
                   <span>30d</span><span>60d</span><span>90d</span><span>180d</span>
                 </div>
               </div>

               <div>
                 <div className="flex justify-between items-center text-sm mb-3">
                   <span className="text-cinder-text-2">Session Replays</span>
                   <span className="font-mono font-medium">30 Days</span>
                 </div>
                 <div className="relative h-4 rounded-full bg-cinder-surface border border-cinder-border shadow-[var(--neu-shadow-in)] px-1 flex items-center">
                    <div className="h-2 w-[33%] rounded-full bg-cinder-sage" />
                    <div className="absolute right-[67%] translate-x-1/2 w-4 h-4 bg-cinder-text-1 rounded-full shadow-md" />
                 </div>
               </div>

               <div className="pt-4 border-t border-cinder-border flex justify-end">
                  <button className="neu-btn primary"><Save size={14}/> Save Preferences</button>
               </div>
             </div>
           </section>

        </div>

      </main>
    </div>
  );
};
