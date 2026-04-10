import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', style, onClick }) => {
  return (
    <div
      className={`glass ${className}`}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
};

interface MetricCardProps {
  label: string;
  value: string | number;
  delta?: number;
  deltaLabel?: string;
  unit?: string;
  icon?: React.ReactNode;
  color?: string;
  isLoading?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  delta,
  deltaLabel,
  unit,
  icon,
  color = 'var(--cinder-ember)',
  isLoading = false,
}) => {
  const deltaPositive = delta !== undefined && delta > 0;
  const deltaNegative = delta !== undefined && delta < 0;

  return (
    <div className="glass p-5 flex flex-col gap-3" style={{ minHeight: 120 }}>
      {isLoading ? (
        <>
          <div className="skeleton h-3 w-20 rounded" />
          <div className="skeleton h-8 w-32 rounded" />
          <div className="skeleton h-3 w-16 rounded" />
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <span style={{ fontSize: 11, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--cinder-text-3)' }}>
              {label}
            </span>
            {icon && (
              <span style={{ color, opacity: 0.8 }}>{icon}</span>
            )}
          </div>

          <div className="flex items-end gap-2">
            <span className="metric-value" style={{ fontSize: 32, fontWeight: 600, color, lineHeight: 1 }}>
              {value}
            </span>
            {unit && (
              <span style={{ fontSize: 14, color: 'var(--cinder-text-3)', marginBottom: 2, fontFamily: 'JetBrains Mono, monospace' }}>
                {unit}
              </span>
            )}
          </div>

          {delta !== undefined && (
            <div className="flex items-center gap-1">
              <span style={{
                fontSize: 11,
                fontFamily: 'JetBrains Mono, monospace',
                color: deltaNegative ? 'var(--cinder-sage)' : deltaPositive ? 'var(--cinder-ember)' : 'var(--cinder-text-3)',
              }}>
                {deltaPositive ? '▲' : deltaNegative ? '▼' : '—'}
                {' '}
                {Math.abs(delta)}
              </span>
              {deltaLabel && (
                <span style={{ fontSize: 11, color: 'var(--cinder-text-3)' }}>{deltaLabel}</span>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

// Skeleton card
export const SkeletonCard: React.FC<{ height?: number }> = ({ height = 120 }) => (
  <div className="glass p-5" style={{ minHeight: height }}>
    <div className="flex flex-col gap-3">
      <div className="skeleton h-3 w-24 rounded" />
      <div className="skeleton h-8 w-36 rounded" />
      <div className="skeleton h-3 w-20 rounded" />
    </div>
  </div>
);
