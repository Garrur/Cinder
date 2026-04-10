import React, { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, Flame } from 'lucide-react';
import { MOCK_TOP_ERRORS } from '../../data/mockData';

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const width = 60;
  const height = 24;
  const points = data
    .map((v, i) => `${(i / (data.length - 1)) * width},${height - (v / max) * height}`)
    .join(' ');

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={`spark-${data[0]}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e8622a" stopOpacity={0.4} />
          <stop offset="100%" stopColor="#e8622a" stopOpacity={0} />
        </linearGradient>
      </defs>
      <polyline
        points={points}
        fill="none"
        stroke="#e8622a"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

interface TopErrorsTableProps {
  isLoading?: boolean;
  onSelectError?: (fingerprint: string) => void;
}

export const TopErrorsTable: React.FC<TopErrorsTableProps> = ({ isLoading = false, onSelectError }) => {
  if (isLoading) {
    return (
      <div className="glass p-5">
        <div className="skeleton h-4 w-32 rounded mb-4" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-12 rounded mb-2" />
        ))}
      </div>
    );
  }

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 600, color: 'var(--cinder-text-1)' }}>
          Top Errors
        </h2>
        <span style={{ fontSize: 11, color: 'var(--cinder-text-3)' }}>by occurrence</span>
      </div>

      {MOCK_TOP_ERRORS.length === 0 ? (
        <div className="empty-state">
          <span className="empty-state-icon">🔥</span>
          <p className="empty-state-message">
            No errors logged yet. Either your code is clean or nobody showed up.
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="flat-table">
            <thead>
              <tr>
                <th>Fingerprint</th>
                <th>Error</th>
                <th style={{ textAlign: 'right' }}>Count</th>
                <th>Last Seen</th>
                <th>Trend</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {MOCK_TOP_ERRORS.map((err) => (
                <tr
                  key={err.fingerprint}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectError?.(err.fingerprint)}
                >
                  <td>
                    <div className="flex items-center gap-2">
                      <span style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: 11,
                        color: 'var(--cinder-ember)',
                        background: 'rgba(232, 98, 42, 0.1)',
                        padding: '2px 6px',
                        borderRadius: 4,
                      }}>
                        {err.fingerprint}
                      </span>
                      {err.newInRelease && (
                        <span style={{
                          fontSize: 9,
                          background: 'rgba(123, 130, 212, 0.2)',
                          color: 'var(--cinder-indigo)',
                          padding: '1px 5px',
                          borderRadius: 3,
                          fontWeight: 600,
                          letterSpacing: '0.05em',
                        }}>
                          NEW
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div>
                      <span style={{ color: 'var(--cinder-amber)', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}>
                        {err.type}
                      </span>
                      <p style={{ color: 'var(--cinder-text-2)', fontSize: 12, marginTop: 2, maxWidth: 280 }}
                        className="truncate"
                      >
                        {err.message}
                      </p>
                    </div>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span style={{
                      fontFamily: 'JetBrains Mono, monospace',
                      fontSize: 14,
                      fontWeight: 600,
                      color: 'var(--cinder-text-1)',
                    }}>
                      {err.count.toLocaleString()}
                    </span>
                  </td>
                  <td>
                    <span style={{ fontSize: 11, color: 'var(--cinder-text-3)' }}>
                      {formatDistanceToNow(new Date(err.lastSeen), { addSuffix: true })}
                    </span>
                  </td>
                  <td>
                    <Sparkline data={err.sparkline} />
                  </td>
                  <td>
                    <ExternalLink size={12} color="var(--cinder-text-3)" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
