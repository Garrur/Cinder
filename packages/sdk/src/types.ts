// ─────────────────────────────────────────────
// Cinder SDK — Type Definitions
// ─────────────────────────────────────────────

export interface CinderConfig {
  dsn: string;
  appId: string;
  environment?: string;
  release?: string;
  sampleRate?: number;
  sessionReplay?: boolean;
  maskInputs?: boolean;
  ignoreErrors?: Array<string | RegExp>;
  beforeSend?: (event: CinderEvent) => CinderEvent | null | false;
  debug?: boolean;
}

export type EventType =
  | 'error'
  | 'unhandled_rejection'
  | 'vital'
  | 'network'
  | 'custom'
  | 'transaction'
  | 'replay_chunk';

export interface Breadcrumb {
  timestamp: number;
  type: 'navigation' | 'click' | 'fetch' | 'xhr' | 'console' | 'custom';
  category: string;
  message: string;
  data?: Record<string, unknown>;
  level?: 'debug' | 'info' | 'warning' | 'error';
}

export interface StackFrame {
  filename?: string;
  function?: string;
  lineno?: number;
  colno?: number;
  in_app?: boolean;
}

export interface ErrorInfo {
  type: string;
  value: string;
  stacktrace?: StackFrame[];
}

export interface VitalInfo {
  metric: 'LCP' | 'INP' | 'CLS' | 'TTFB' | 'FCP' | 'custom';
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  url?: string;
  label?: string;
}

export interface NetworkInfo {
  method: string;
  url: string;
  status?: number;
  duration?: number;
  requestSize?: number;
  responseSize?: number;
  slow?: boolean;
  failed?: boolean;
}

export interface UserInfo {
  id?: string;
  email?: string;
  username?: string;
  [key: string]: unknown;
}

export interface Transaction {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  apdexT?: number;
  apdexScore?: number;
  tags?: Record<string, string>;
}

export interface CinderEvent {
  id: string;
  type: EventType;
  appId: string;
  sessionId: string;
  release?: string;
  environment?: string;
  timestamp: number;
  fingerprint?: string;
  error?: ErrorInfo;
  breadcrumbs?: Breadcrumb[];
  vital?: VitalInfo;
  network?: NetworkInfo;
  user?: UserInfo;
  tags?: Record<string, string>;
  transaction?: Transaction;
  data?: Record<string, unknown>;
}

export interface CinderSDK {
  init(config: CinderConfig): void;
  track(name: string, data?: Record<string, unknown>): void;
  setUser(user: UserInfo): void;
  addTag(key: string, value: string): void;
  startTransaction(name: string, apdexT?: number): Transaction;
  endTransaction(transaction: Transaction): void;
  mark(label: string, value?: number): void;
  optOut(): void;
  optIn(): void;
  isOptedOut(): boolean;
}
