// ─────────────────────────────────────────────
// Cinder SDK — Web Vitals Integration
// LCP, INP, CLS, TTFB, FCP via PerformanceObserver
// ─────────────────────────────────────────────

import type { CinderEvent, VitalInfo } from '../types';
import { core } from '../core/core';
import { sendEvent } from '../transport/sender';
import { generateId, now } from '../core/utils';

type VitalMetric = 'LCP' | 'INP' | 'CLS' | 'TTFB' | 'FCP';

const LCP_GOOD = 2500;
const LCP_POOR = 4000;
const INP_GOOD = 200;
const INP_POOR = 500;
const CLS_GOOD = 0.1;
const CLS_POOR = 0.25;
const TTFB_GOOD = 800;
const TTFB_POOR = 1800;
const FCP_GOOD = 1800;
const FCP_POOR = 3000;

function getRating(metric: VitalMetric, value: number): 'good' | 'needs-improvement' | 'poor' {
  const thresholds: Record<VitalMetric, [number, number]> = {
    LCP: [LCP_GOOD, LCP_POOR],
    INP: [INP_GOOD, INP_POOR],
    CLS: [CLS_GOOD, CLS_POOR],
    TTFB: [TTFB_GOOD, TTFB_POOR],
    FCP: [FCP_GOOD, FCP_POOR],
  };
  const [good, poor] = thresholds[metric];
  if (value <= good) return 'good';
  if (value <= poor) return 'needs-improvement';
  return 'poor';
}

function sendVital(info: VitalInfo): void {
  try {
    if (!core.shouldCapture()) return;
    const event: CinderEvent = {
      id: generateId(),
      type: 'vital',
      appId: core.config?.appId ?? '',
      sessionId: core.sessionId,
      release: core.config?.release,
      environment: core.config?.environment,
      timestamp: now(),
      vital: info,
      user: core.user ?? undefined,
      tags: { ...core.tags },
    };
    sendEvent(event);
    core.log(`Vital ${info.metric}: ${info.value} (${info.rating})`);
  } catch {}
}

export function installVitalsObserver(): void {
  try {
    if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') return;

    // LCP
    try {
      const lcpObserver = new PerformanceObserver((list) => {
        try {
          const entries = list.getEntries();
          const last = entries[entries.length - 1] as PerformanceEntry & { renderTime?: number; loadTime?: number };
          if (last) {
            const value = (last as PerformanceEntry & { renderTime: number; loadTime: number }).renderTime || (last as PerformanceEntry & { renderTime: number; loadTime: number }).loadTime;
            sendVital({
              metric: 'LCP',
              value: Math.round(value),
              rating: getRating('LCP', value),
              url: window.location.href,
            });
          }
        } catch {}
      });
      lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
    } catch {}

    // CLS
    try {
      let clsValue = 0;
      const clsObserver = new PerformanceObserver((list) => {
        try {
          for (const entry of list.getEntries()) {
            const e = entry as PerformanceEntry & { hadRecentInput?: boolean; value?: number };
            if (!e.hadRecentInput) {
              clsValue += e.value ?? 0;
            }
          }
        } catch {}
      });
      clsObserver.observe({ type: 'layout-shift', buffered: true });

      // Send CLS on page hide
      window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && clsValue > 0) {
          sendVital({
            metric: 'CLS',
            value: Math.round(clsValue * 1000) / 1000,
            rating: getRating('CLS', clsValue),
            url: window.location.href,
          });
        }
      });
    } catch {}

    // FCP + TTFB from navigation timing
    try {
      const navObserver = new PerformanceObserver((list) => {
        try {
          const entries = list.getEntries();
          for (const entry of entries) {
            const nav = entry as PerformanceNavigationTiming;
            const ttfb = nav.responseStart - nav.requestStart;
            if (ttfb > 0) {
              sendVital({
                metric: 'TTFB',
                value: Math.round(ttfb),
                rating: getRating('TTFB', ttfb),
                url: window.location.href,
              });
            }
          }
        } catch {}
      });
      navObserver.observe({ type: 'navigation', buffered: true });
    } catch {}

    // FCP via paint observer
    try {
      const paintObserver = new PerformanceObserver((list) => {
        try {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              const value = entry.startTime;
              sendVital({
                metric: 'FCP',
                value: Math.round(value),
                rating: getRating('FCP', value),
                url: window.location.href,
              });
            }
          }
        } catch {}
      });
      paintObserver.observe({ type: 'paint', buffered: true });
    } catch {}

    // INP via event timing
    try {
      let maxInp = 0;
      const inpObserver = new PerformanceObserver((list) => {
        try {
          for (const entry of list.getEntries()) {
            const e = entry as PerformanceEntry & { processingStart?: number; processingEnd?: number };
            const inp = (e.processingEnd ?? 0) - (e.processingStart ?? 0) + entry.duration;
            if (inp > maxInp) {
              maxInp = inp;
              sendVital({
                metric: 'INP',
                value: Math.round(inp),
                rating: getRating('INP', inp),
                url: window.location.href,
              });
            }
          }
        } catch {}
      });
      inpObserver.observe({ type: 'event', buffered: true, durationThreshold: 16 } as PerformanceObserverInit);
    } catch {}
  } catch {}
}

export function markVital(label: string, value?: number): void {
  try {
    if (!core.shouldCapture()) return;
    const val = value ?? performance.now();
    sendVital({
      metric: 'custom',
      value: Math.round(val),
      rating: 'good',
      url: window.location.href,
      label,
    });
  } catch {}
}
