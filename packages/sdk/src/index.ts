// ─────────────────────────────────────────────
// Cinder SDK — Main Entry Point
// ─────────────────────────────────────────────

import type { CinderConfig, UserInfo, Transaction } from './types';
import { core } from './core/core';
import { initTransport, sendEvent } from './transport/sender';
import { installErrorHandlers } from './integrations/errors';
import { installNetworkPatches } from './integrations/network';
import { installVitalsObserver, markVital } from './integrations/vitals';
import { installBreadcrumbCapture } from './integrations/breadcrumbs';
import { startTransaction as _startTx, endTransaction as _endTx } from './integrations/transactions';
import { clearAllCinderData } from './transport/queue';
import { generateId, now } from './core/utils';
import type { CinderEvent } from './types';

export type { CinderConfig, UserInfo, Transaction, CinderEvent };
export type { Breadcrumb, ErrorInfo, VitalInfo, NetworkInfo, StackFrame } from './types';

export { CinderErrorBoundary } from './react/ErrorBoundary';

// ─── init ─────────────────────────────────────
export function init(config: CinderConfig): void {
  try {
    core.init(config);
    if (core.isOptedOut()) return;

    initTransport();
    installErrorHandlers();
    installNetworkPatches();
    installVitalsObserver();
    installBreadcrumbCapture();

    core.log('Cinder initialized', { appId: config.appId, release: config.release });
  } catch {}
}

// ─── track ────────────────────────────────────
export function track(name: string, data?: Record<string, unknown>): void {
  try {
    if (!core.shouldCapture()) return;
    const event: CinderEvent = {
      id: generateId(),
      type: 'custom',
      appId: core.config?.appId ?? '',
      sessionId: core.sessionId,
      release: core.config?.release,
      environment: core.config?.environment,
      timestamp: now(),
      data: { name, ...data },
      user: core.user ?? undefined,
      tags: { ...core.tags },
    };
    sendEvent(event);
  } catch {}
}

// ─── setUser ──────────────────────────────────
export function setUser(user: UserInfo): void {
  try {
    core.setUser(user);
  } catch {}
}

// ─── addTag ───────────────────────────────────
export function addTag(key: string, value: string): void {
  try {
    core.addTag(key, value);
  } catch {}
}

// ─── mark (custom vital) ──────────────────────
export function mark(label: string, value?: number): void {
  try {
    markVital(label, value);
  } catch {}
}

// ─── startTransaction ─────────────────────────
export function startTransaction(name: string, apdexT?: number): Transaction {
  return _startTx(name, apdexT);
}

// ─── endTransaction ───────────────────────────
export function endTransaction(transaction: Transaction): void {
  try {
    _endTx(transaction);
  } catch {}
}

// ─── optOut ───────────────────────────────────
export function optOut(): void {
  try {
    core.optOut();
    void clearAllCinderData();
    core.log('Opted out. All collection halted and data wiped.');
  } catch {}
}

// ─── optIn ────────────────────────────────────
export function optIn(): void {
  try {
    core.optIn();
    core.log('Opted in.');
  } catch {}
}

// ─── isOptedOut ───────────────────────────────
export function isOptedOut(): boolean {
  return core.isOptedOut();
}

// ─── Default export (namespace style) ─────────
const cinder = {
  init,
  track,
  setUser,
  addTag,
  mark,
  startTransaction,
  endTransaction,
  optOut,
  optIn,
  isOptedOut,
};

export default cinder;
