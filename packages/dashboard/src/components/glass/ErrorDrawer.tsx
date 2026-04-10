import React from 'react';
import { X, Clock, Flame, ShieldAlert, Code2, Link as LinkIcon, Play, Copy, ArrowRight } from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';

interface ErrorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  fingerprint: string | null;
}

// Mock detail data based on fingerprint
const MOCK_DETAIL = {
  fingerprint: 'a1b2c3d4',
  type: 'TypeError',
  message: "Cannot read properties of undefined (reading 'map')",
  url: 'https://app.acme.io/dashboard/orders',
  timestamp: Date.now() - 120000,
  user: { email: 'alex@acme.io', id: 'usr_1992X' },
  os: 'macOS 14.2.1',
  browser: 'Chrome 125.0.0.0',
  device: 'Desktop',
  release: '2.4.1',
  stacktrace: [
    { filename: 'webpack://acme/./src/components/OrderList.tsx', function: 'OrderList', lineno: 42, colno: 18, in_app: true },
    { filename: 'webpack://acme/./src/pages/Orders.tsx', function: 'Orders', lineno: 87, colno: 5, in_app: true },
    { filename: 'webpack://acme/./node_modules/react-dom/cjs/react-dom.development.js', function: 'commitRootImpl', lineno: 22711, colno: 14, in_app: false },
  ],
  breadcrumbs: [
    { timestamp: Date.now() - 5000, type: 'navigation', category: 'navigation', message: 'Navigated to /orders', level: 'info' },
    { timestamp: Date.now() - 3000, type: 'click', category: 'ui', message: 'Click on button#export-csv', level: 'info' },
    { timestamp: Date.now() - 1000, type: 'fetch', category: 'network', data: { status: 500 }, message: 'GET /api/v2/orders/export', level: 'error' },
  ],
};

export const ErrorDrawer: React.FC<ErrorDrawerProps> = ({ isOpen, onClose, fingerprint }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className="drawer-overlay" onClick={onClose} />
      <div className="drawer p-6 flex flex-col gap-6" style={{ width: 680 }}>
        
        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span style={{ color: 'var(--cinder-amber)', fontFamily: 'JetBrains Mono, monospace', fontSize: 14, fontWeight: 600 }}>
                {MOCK_DETAIL.type}
              </span>
              <span style={{ background: 'rgba(232, 98, 42, 0.1)', color: 'var(--cinder-ember)', padding: '2px 8px', borderRadius: 12, fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>
                {MOCK_DETAIL.fingerprint}
              </span>
            </div>
            <h2 style={{ fontSize: 16, color: 'var(--cinder-text-1)', lineHeight: 1.4, wordBreak: 'break-word' }}>
              {MOCK_DETAIL.message}
            </h2>
          </div>
          <button className="neu-btn" style={{ padding: 8, minHeight: 'auto' }} onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          <button className="neu-btn primary">
            <Play size={14} /> View Replay
          </button>
          <button className="neu-btn">
            <ShieldAlert size={14} /> Ignore
          </button>
          <button className="neu-btn">
            <ArrowRight size={14} /> Resolve
          </button>
        </div>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6 py-4 border-y border-cinder-border-hi" style={{ borderColor: 'var(--cinder-border)' }}>
          <div>
            <div style={{ fontSize: 11, color: 'var(--cinder-text-3)', textTransform: 'uppercase' }}>Time</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <Clock size={12} color="var(--cinder-text-3)" />
              {format(MOCK_DETAIL.timestamp, 'MMM d, HH:mm:ss')}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--cinder-text-3)', textTransform: 'uppercase' }}>User</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 4 }}>
              <Flame size={12} color="var(--cinder-ember)" />
              {MOCK_DETAIL.user.email}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--cinder-text-3)', textTransform: 'uppercase' }}>URL</div>
            <div style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }} className="truncate">
              <LinkIcon size={12} color="var(--cinder-text-3)" />
              {new URL(MOCK_DETAIL.url).pathname}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--cinder-text-3)', textTransform: 'uppercase' }}>Browser / OS</div>
            <div style={{ fontSize: 13, marginTop: 4 }}>
              {MOCK_DETAIL.browser} · {MOCK_DETAIL.os}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 11, color: 'var(--cinder-text-3)', textTransform: 'uppercase' }}>Release</div>
            <div style={{ fontSize: 13, marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>
              {MOCK_DETAIL.release}
            </div>
          </div>
        </div>

        {/* Stack Trace (Mocked Shiki style) */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--cinder-text-1)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
            <Code2 size={14} color="var(--cinder-text-3)" /> Stack Trace
          </h3>
          <div className="glass p-4" style={{ background: '#11100f', border: '1px solid var(--cinder-border)', borderRadius: 12, overflowX: 'auto' }}>
            {MOCK_DETAIL.stacktrace.map((frame, i) => (
              <div key={i} style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, lineHeight: 1.6, display: 'flex', opacity: frame.in_app ? 1 : 0.5 }}>
                <span style={{ color: 'var(--cinder-text-3)', width: 30, flexShrink: 0, textAlign: 'right', paddingRight: 12, userSelect: 'none' }}>
                  {i + 1}
                </span>
                <span style={{ color: frame.in_app ? 'var(--cinder-text-1)' : 'var(--cinder-text-2)' }}>
                  at <span style={{ color: 'var(--cinder-sage)' }}>{frame.function}</span> (
                  <span style={{ color: 'var(--cinder-indigo)' }}>{frame.filename.split('/').pop()}</span>
                  <span style={{ color: 'var(--cinder-amber)' }}>:{frame.lineno}:{frame.colno}</span>)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Breadcrumbs Timeline */}
        <div>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--cinder-text-1)', marginBottom: 16, marginTop: 8 }}>
            Breadcrumbs
          </h3>
          <div className="flex flex-col gap-0 pb-4">
            {MOCK_DETAIL.breadcrumbs.map((crumb, i) => (
              <div key={i} className="breadcrumb-line flex items-start gap-4">
                <div className="breadcrumb-dot">
                  {crumb.level === 'error' && <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--cinder-ember)' }} />}
                  {crumb.level !== 'error' && <span style={{ width: 4, height: 4, borderRadius: 2, background: 'var(--cinder-text-3)' }} />}
                </div>
                <div className="flex-1 pb-4">
                  <div className="flex justify-between items-center mb-1">
                    <span style={{ fontSize: 12, fontWeight: 500, color: crumb.level === 'error' ? 'var(--cinder-ember)' : 'var(--cinder-text-1)' }}>
                      {crumb.category}
                    </span>
                    <span style={{ fontSize: 11, color: 'var(--cinder-text-3)', fontFamily: 'JetBrains Mono, monospace' }}>
                      -{Math.round((MOCK_DETAIL.timestamp - crumb.timestamp) / 1000)}s
                    </span>
                  </div>
                  <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--cinder-text-2)', background: 'var(--cinder-surface-2)', padding: '6px 10px', borderRadius: 8 }}>
                    {crumb.message}
                  </div>
                </div>
              </div>
            ))}
            
            {/* Error node */}
            <div className="breadcrumb-line flex items-start gap-4" style={{ minHeight: 0 }}>
              <div className="breadcrumb-dot" style={{ borderColor: 'var(--cinder-ember)', background: 'var(--cinder-bg)' }}>
                <span style={{ width: 6, height: 6, borderRadius: 3, background: 'var(--cinder-ember)' }} />
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-center">
                  <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--cinder-ember)' }}>
                    error
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--cinder-text-3)', fontFamily: 'JetBrains Mono, monospace' }}>
                    0s
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* JSON Viewer */}
        <div>
           <div className="flex items-center justify-between mb-3">
             <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--cinder-text-1)' }}>Raw JSON</h3>
             <button className="flex items-center gap-1 text-cinder-text-3 hover:text-cinder-text-1 transition-all" style={{ fontSize: 11 }}>
               <Copy size={12} /> Copy
             </button>
           </div>
           <div className="glass p-4" style={{ background: '#11100f', border: '1px solid var(--cinder-border)', borderRadius: 12, overflowX: 'auto' }}>
            <pre style={{ margin: 0, fontSize: 11, color: 'var(--cinder-text-2)' }}>
              {JSON.stringify(MOCK_DETAIL, null, 2)}
            </pre>
           </div>
        </div>

      </div>
    </>
  );
};
