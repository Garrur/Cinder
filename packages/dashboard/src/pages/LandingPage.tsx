import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Activity, GitCommit, ArrowRight, Terminal } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div className="min-h-screen bg-[#111] text-[#E0E0E0] overflow-x-hidden selection:bg-orange-500/30 selection:text-white">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-orange-600/10 rounded-full blur-[120px] mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[40%] right-[-10%] w-[40%] h-[60%] bg-amber-500/5 rounded-full blur-[150px] mix-blend-screen animate-pulse" style={{ animationDuration: '12s' }} />
      </div>

      {/* Navigation */}
      <nav className="relative z-10 container mx-auto px-6 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-red-600 flex items-center justify-center shadow-[0_0_15px_rgba(249,115,22,0.4)]">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-wider text-white">CINDER</span>
        </div>
        <div className="flex items-center gap-6">
          <a href="https://github.com/my-org/cinder" target="_blank" rel="noreferrer" className="text-sm font-medium text-gray-400 hover:text-white transition-colors duration-300">
            Documentation
          </a>
          <button 
            onClick={() => navigate('/dashboard')}
            className="px-5 py-2 rounded-full border border-white/10 bg-white/5 hover:bg-white/10 text-sm font-semibold transition-all duration-300 backdrop-blur-md"
          >
            Open Dashboard
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className={`relative z-10 container mx-auto px-6 pt-32 pb-24 flex flex-col items-center text-center transition-all duration-1000 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-400 text-xs font-semibold mb-8 shadow-[0_0_15px_rgba(249,115,22,0.15)]">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
          </span>
          v1.0.0 is Live
        </div>
        
        <h1 className="text-6xl md:text-8xl font-black tracking-tight leading-[1.1] mb-6 drop-shadow-2xl">
          Every crash leaves an ash trail.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-500 to-amber-500">
            Cinder reads it.
          </span>
        </h1>
        
        <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mb-12 font-light leading-relaxed">
          The unapologetically fast, self-hosted observability platform built entirely for modern frontends. Stop guessing why your React app crashed.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <button 
            onClick={() => navigate('/dashboard')}
            className="group relative px-8 py-4 rounded-xl font-bold text-white shadow-[0_0_40px_rgba(249,115,22,0.3)] hover:shadow-[0_0_60px_rgba(249,115,22,0.5)] transition-all duration-300 flex items-center gap-3 overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-orange-500 to-red-600 transition-transform duration-300 group-hover:scale-105" />
            <span className="relative">Enter Dashboard</span>
            <ArrowRight className="relative w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          
          <div className="px-6 py-4 rounded-xl border border-white/10 bg-[#1A1A1A]/80 backdrop-blur-xl font-mono text-sm text-gray-300 flex items-center gap-3 shadow-xl">
            <Terminal className="w-4 h-4 text-orange-500" />
            <span>pnpm add cinder-sdk</span>
          </div>
        </div>
      </div>

      {/* Code Showcase & Wow Moment */}
      <div className={`relative z-10 w-full max-w-5xl mx-auto px-6 py-12 transition-all duration-1000 delay-300 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="relative rounded-2xl border border-white/5 bg-[#151515]/90 backdrop-blur-2xl shadow-2xl overflow-hidden group">
          {/* Mac window header */}
          <div className="px-4 py-3 border-b border-white/5 flex items-center gap-2 bg-gradient-to-b from-white/5 to-transparent">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
            <span className="ml-4 text-xs font-mono text-gray-500 border border-white/10 rounded px-2 py-0.5">App.tsx</span>
          </div>
          
          <div className="p-6 md:p-8 font-mono text-sm md:text-base leading-relaxed overflow-x-auto relative">
            <pre className="text-gray-300">
              <span className="text-purple-400">import</span> {'{ init }'} <span className="text-purple-400">from</span> <span className="text-green-400">'cinder-sdk'</span>;{'\n'}
              <span className="text-purple-400">import</span> {'{ CinderErrorBoundary }'} <span className="text-purple-400">from</span> <span className="text-green-400">'cinder-sdk/react'</span>;{'\n\n'}
              
              <span className="text-blue-400">init</span>({'{'}{'\n'}
              {'  '}dsn: <span className="text-green-400">'http://cinder.local/v1'</span>,{'\n'}
              {'  '}appId: <span className="text-green-400">'frontend-core'</span>,{'\n'}
              {'  '}sessionReplay: <span className="text-orange-400">true</span>{'\n'}
              {'}'});{'\n\n'}

              <span className="text-purple-400">export default function</span> <span className="text-blue-400">App</span>() {'{'}{'\n'}
              {'  '}<span className="text-purple-400">return</span> ({'\n'}
              {'    '}<span className="text-red-400">{'<'}CinderErrorBoundary{'>'}</span>{'\n'}
              {'      '}<span className="text-red-400">{'<'}YourApplication {'/>'}</span>{'\n'}
              {'    '}<span className="text-red-400">{'</'}CinderErrorBoundary{'>'}</span>{'\n'}
              {'  '});{'\n'}
              {'}'}
            </pre>

            {/* Simulated Data Stream Overlay */}
            <div className="absolute right-8 top-8 bottom-8 w-64 border border-orange-500/20 bg-[#1A1A1A]/95 backdrop-blur-md rounded-xl p-4 shadow-2xl transform translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500 pointer-events-none hidden md:block">
              <div className="text-xs font-semibold text-orange-500 mb-3 uppercase tracking-wider flex justify-between">
                Live Telemetry 
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse mt-0.5"></span>
              </div>
              <div className="space-y-3">
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px] text-gray-400"><span className="text-green-400">LCP</span> <span>840ms</span></div>
                  <div className="h-1 w-full bg-white/5 rounded"><div className="h-full bg-green-500 rounded" style={{ width: '40%' }}></div></div>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex justify-between text-[11px] text-gray-400"><span className="text-yellow-400">INP</span> <span>120ms</span></div>
                  <div className="h-1 w-full bg-white/5 rounded"><div className="h-full bg-yellow-500 rounded" style={{ width: '60%' }}></div></div>
                </div>
                <div className="mt-4 p-2 bg-red-500/10 border border-red-500/20 rounded text-[10px] text-red-300 font-mono">
                  [Exception] Cannot read property 'map' of undefined
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Feature Grid */}
      <div className={`relative z-10 container mx-auto px-6 py-24 transition-all duration-1000 delay-500 transform ${mounted ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        <div className="grid md:grid-cols-3 gap-6">
          <FeatureCard 
            icon={<ShieldAlert className="w-8 h-8 text-red-500" />}
            title="Zero-Config Errors"
            desc="Drop in the ErrorBoundary and catch 100% of unhandled exceptions, unhandled promises, and React render crashes instantly."
          />
          <FeatureCard 
            icon={<Activity className="w-8 h-8 text-orange-500" />}
            title="Web Vitals & Performance"
            desc="Track real-world page load speeds across all your users. Automatic INP, LCP, and CLS scores with percentile breakdowns."
          />
          <FeatureCard 
            icon={<GitCommit className="w-8 h-8 text-amber-500" />}
            title="Breadcrumbs & Replay"
            desc="Know exactly what happened before the crash with an interactive timeline of clicks, network requests, and DOM mutations."
          />
        </div>
      </div>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, desc: string }> = ({ icon, title, desc }) => (
  <div className="p-8 rounded-2xl border border-white/5 bg-[#151515] hover:bg-[#1A1A1A] transition-colors duration-300 shadow-[0_4px_20px_rgba(0,0,0,0.5)] group">
    <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
    <p className="text-gray-400 leading-relaxed text-sm">{desc}</p>
  </div>
);
