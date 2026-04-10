// ─────────────────────────────────────────────
// Cinder Dashboard — Mock Data
// Realistic mock data for all pages
// ─────────────────────────────────────────────

export const MOCK_APPS = [
  { id: 'app_prod_01', name: 'acme-frontend', environment: 'production', release: '2.4.1' },
  { id: 'app_stag_01', name: 'acme-frontend', environment: 'staging', release: '2.5.0-rc.2' },
];

// Generate hourly error data for past 24h
function generateHourlyErrors() {
  const now = Date.now();
  const data = [];
  for (let i = 23; i >= 0; i--) {
    const hour = new Date(now - i * 3600000);
    const baseCount = 8 + Math.floor(Math.random() * 20);
    const spike = (i === 6 || i === 14) ? baseCount * 3 : 0;
    data.push({
      hour: hour.toISOString(),
      timestamp: hour.getTime(),
      count: baseCount + spike,
    });
  }
  return data;
}

export const MOCK_HOURLY_ERRORS = generateHourlyErrors();

export const MOCK_STATS = {
  totalErrors: 1247,
  errorRate: 0.023,
  avgLCP: 1840,
  apdex: 0.87,
  sessions: 54231,
  errorRateDelta: -0.003,
  lcpDelta: -120,
  apdexDelta: 0.02,
};

export const MOCK_TOP_ERRORS = [
  {
    fingerprint: 'a1b2c3d4',
    type: 'TypeError',
    message: "Cannot read properties of undefined (reading 'map')",
    count: 312,
    lastSeen: Date.now() - 180000,
    firstSeen: Date.now() - 86400000 * 3,
    release: '2.4.1',
    sparkline: [4, 8, 6, 12, 9, 14, 11, 18, 15, 20],
    environment: 'production',
    newInRelease: false,
  },
  {
    fingerprint: 'e5f6a7b8',
    type: 'ReferenceError',
    message: 'analyticsWidget is not defined',
    count: 187,
    lastSeen: Date.now() - 600000,
    firstSeen: Date.now() - 86400000 * 1,
    release: '2.4.1',
    sparkline: [0, 0, 2, 8, 15, 22, 20, 25, 18, 22],
    environment: 'production',
    newInRelease: true,
  },
  {
    fingerprint: 'c9d0e1f2',
    type: 'ChunkLoadError',
    message: 'Loading chunk 42 failed. (error: https://cdn.acme.io/static/js/42.chunk.js)',
    count: 156,
    lastSeen: Date.now() - 3600000,
    firstSeen: Date.now() - 86400000 * 7,
    release: '2.4.0',
    sparkline: [12, 10, 14, 8, 6, 5, 4, 3, 2, 1],
    environment: 'production',
    newInRelease: false,
  },
  {
    fingerprint: 'g3h4i5j6',
    type: 'NetworkError',
    message: 'Failed to fetch /api/v2/user/profile (503)',
    count: 89,
    lastSeen: Date.now() - 7200000,
    firstSeen: Date.now() - 86400000 * 2,
    release: '2.4.1',
    sparkline: [20, 18, 15, 10, 8, 6, 5, 4, 3, 2],
    environment: 'production',
    newInRelease: false,
  },
  {
    fingerprint: 'k7l8m9n0',
    type: 'UnhandledRejection',
    message: 'Unhandled promise rejection: AbortError: signal is aborted without reason',
    count: 67,
    lastSeen: Date.now() - 900000,
    firstSeen: Date.now() - 86400000 * 5,
    release: '2.4.1',
    sparkline: [2, 3, 5, 4, 6, 5, 8, 7, 9, 8],
    environment: 'production',
    newInRelease: false,
  },
];

export const MOCK_VITALS_HEATMAP = [
  { url: '/dashboard', LCP: 1240, CLS: 0.04, INP: 180, lcpRating: 'good', clsRating: 'good', inpRating: 'good' },
  { url: '/products', LCP: 2680, CLS: 0.12, INP: 240, lcpRating: 'needs-improvement', clsRating: 'needs-improvement', inpRating: 'needs-improvement' },
  { url: '/checkout', LCP: 3900, CLS: 0.28, INP: 520, lcpRating: 'poor', clsRating: 'poor', inpRating: 'poor' },
  { url: '/account', LCP: 1850, CLS: 0.07, INP: 195, lcpRating: 'good', clsRating: 'good', inpRating: 'good' },
  { url: '/search', LCP: 2200, CLS: 0.09, INP: 310, lcpRating: 'needs-improvement', clsRating: 'good', inpRating: 'needs-improvement' },
];

export const MOCK_EVENTS = Array.from({ length: 40 }, (_, i) => {
  const types = ['error', 'unhandled_rejection', 'network', 'vital', 'custom'];
  const type = types[i % types.length];
  const errors = [
    { type: 'TypeError', message: "Cannot read properties of undefined (reading 'map')", fingerprint: 'a1b2c3d4' },
    { type: 'ReferenceError', message: 'analyticsWidget is not defined', fingerprint: 'e5f6a7b8' },
    { type: 'ChunkLoadError', message: 'Loading chunk 42 failed.', fingerprint: 'c9d0e1f2' },
  ];
  const error = errors[i % errors.length];

  return {
    id: `evt_${i.toString().padStart(4, '0')}`,
    type,
    appId: 'app_prod_01',
    sessionId: `sess_${Math.floor(i / 3).toString().padStart(4, '0')}`,
    fingerprint: type === 'error' ? error.fingerprint : undefined,
    release: '2.4.1',
    environment: 'production',
    timestamp: Date.now() - (40 - i) * 60000 * 3,
    error: type === 'error' ? {
      type: error.type,
      value: error.message,
      stacktrace: [
        { filename: 'webpack://acme/./src/components/ProductList.tsx', function: 'ProductList', lineno: 42, colno: 18, in_app: true },
        { filename: 'webpack://acme/./src/pages/Products.tsx', function: 'Products', lineno: 87, colno: 5, in_app: true },
        { filename: 'webpack://acme/./node_modules/react-dom/cjs/react-dom.development.js', function: 'commitRootImpl', lineno: 22711, colno: 14, in_app: false },
      ],
    } : undefined,
    breadcrumbs: [
      { timestamp: Date.now() - 5000, type: 'navigation', category: 'navigation', message: 'Navigated to /products', level: 'info' },
      { timestamp: Date.now() - 3000, type: 'click', category: 'ui', message: 'Click on button#load-more', level: 'info' },
      { timestamp: Date.now() - 1000, type: 'fetch', category: 'network', message: 'GET /api/v2/products', data: { status: 200, duration: 245 }, level: 'info' },
    ],
    user: { id: `user_${1000 + i}`, email: `user${i}@acme.io` },
    tags: { platform: 'web', browser: 'Chrome 125', os: 'macOS 14' },
  };
});

export const MOCK_SESSIONS = Array.from({ length: 20 }, (_, i) => ({
  id: `sess_${i.toString().padStart(4, '0')}`,
  appId: 'app_prod_01',
  startedAt: Date.now() - (20 - i) * 900000,
  endedAt: Date.now() - (20 - i) * 900000 + 600000,
  errorCount: i % 3 === 0 ? 0 : Math.floor(Math.random() * 5) + 1,
  replayAvailable: i % 2 === 0,
  user: { id: `user_${1000 + i}`, email: `user${i}@acme.io` },
  environment: 'production',
  release: '2.4.1',
  duration: 600000,
  pageViews: 4 + Math.floor(Math.random() * 8),
}));

export const MOCK_VITALS_OVER_TIME = Array.from({ length: 30 }, (_, i) => {
  const date = new Date(Date.now() - (29 - i) * 86400000);
  return {
    date: date.toISOString().split('T')[0],
    LCP: 1500 + Math.random() * 1000,
    CLS: 0.05 + Math.random() * 0.15,
    INP: 150 + Math.random() * 200,
    FCP: 800 + Math.random() * 600,
    TTFB: 400 + Math.random() * 400,
  };
});

export const MOCK_PERCENTILES = {
  LCP: { p50: 1840, p75: 2450, p95: 3820, p99: 5100, count: 12847 },
  INP: { p50: 180, p75: 240, p95: 420, p99: 680, count: 12847 },
  CLS: { p50: 0.06, p75: 0.12, p95: 0.24, p99: 0.38, count: 12847 },
  TTFB: { p50: 520, p75: 780, p95: 1240, p99: 1980, count: 12847 },
  FCP: { p50: 1200, p75: 1680, p95: 2800, p99: 4200, count: 12847 },
};

export const MOCK_ALERTS = [
  { id: 'alert_01', appId: 'app_prod_01', name: 'High Error Rate', metric: 'error_rate', operator: 'gt', threshold: 0.05, windowMinutes: 5, webhookUrl: 'https://hooks.slack.com/...', enabled: true, lastFiredAt: Date.now() - 3600000 },
  { id: 'alert_02', appId: 'app_prod_01', name: 'LCP Regression', metric: 'LCP', operator: 'gt', threshold: 4000, windowMinutes: 15, webhookUrl: null, enabled: true, lastFiredAt: null },
  { id: 'alert_03', appId: 'app_prod_01', name: 'Error Spike', metric: 'error_count', operator: 'gt', threshold: 50, windowMinutes: 1, webhookUrl: null, enabled: false, lastFiredAt: Date.now() - 86400000 },
];
