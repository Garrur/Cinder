import React from 'react';
import { MOCK_VITALS_HEATMAP } from '../../data/mockData';

type Rating = 'good' | 'needs-improvement' | 'poor';

const RATING_COLORS: Record<Rating, string> = {
  good: 'var(--cinder-sage)',
  'needs-improvement': 'var(--cinder-amber)',
  poor: 'var(--cinder-ember)',
};

const RATING_BG: Record<Rating, string> = {
  good: 'rgba(122, 171, 138, 0.15)',
  'needs-improvement': 'rgba(212, 146, 74, 0.15)',
  poor: 'rgba(232, 98, 42, 0.15)',
};

function RatingCell({ value, rating, unit = '' }: { value: number; rating: string; unit?: string }) {
  const r = rating as Rating;
  return (
    <td style={{ padding: '10px 16px', verticalAlign: 'middle' }}>
      <span style={{
        display: 'inline-block',
        background: RATING_BG[r],
        color: RATING_COLORS[r],
        borderRadius: 4,
        padding: '2px 8px',
        fontSize: 12,
        fontFamily: 'JetBrains Mono, monospace',
        fontWeight: 500,
      }}>
        {typeof value === 'number' && value < 1 ? value.toFixed(3) : Math.round(value).toLocaleString()}{unit}
      </span>
    </td>
  );
}

export const VitalsHeatmap: React.FC<{ isLoading?: boolean }> = ({ isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="glass p-5">
        <div className="skeleton h-4 w-32 rounded mb-4" />
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-10 rounded mb-2" />
        ))}
      </div>
    );
  }

  return (
    <div className="glass p-5">
      <div className="flex items-center justify-between mb-4">
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 15, fontWeight: 600, color: 'var(--cinder-text-1)' }}>
          Vitals Heatmap
        </h2>
        <div className="flex gap-3">
          {(['good', 'needs-improvement', 'poor'] as Rating[]).map((r) => (
            <div key={r} className="flex items-center gap-1">
              <span style={{ width: 8, height: 8, borderRadius: 2, background: RATING_COLORS[r], display: 'inline-block' }} />
              <span style={{ fontSize: 10, color: 'var(--cinder-text-3)' }}>
                {r === 'needs-improvement' ? 'meh' : r}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table className="flat-table" style={{ minWidth: 500 }}>
          <thead>
            <tr>
              <th>URL</th>
              <th>LCP</th>
              <th>CLS</th>
              <th>INP</th>
            </tr>
          </thead>
          <tbody>
            {MOCK_VITALS_HEATMAP.map((row) => (
              <tr key={row.url}>
                <td>
                  <span style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: 12, color: 'var(--cinder-text-1)' }}>
                    {row.url}
                  </span>
                </td>
                <RatingCell value={row.LCP} rating={row.lcpRating} unit="ms" />
                <RatingCell value={row.CLS} rating={row.clsRating} />
                <RatingCell value={row.INP} rating={row.inpRating} unit="ms" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
