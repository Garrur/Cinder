// ─────────────────────────────────────────────
// Cinder SDK — Transaction / Apdex Tracking
// T=500ms default, score: 0.00–1.00
// ─────────────────────────────────────────────

import type { Transaction, CinderEvent } from '../types';
import { core } from '../core/core';
import { sendEvent } from '../transport/sender';
import { generateId, now } from '../core/utils';

const DEFAULT_APDEX_T = 500; // ms

export function startTransaction(name: string, apdexT = DEFAULT_APDEX_T): Transaction {
  const transaction: Transaction = {
    id: generateId(),
    name,
    startTime: now(),
    apdexT,
    tags: { ...core.tags },
  };
  core.log('Transaction started:', name);
  return transaction;
}

export function endTransaction(transaction: Transaction): void {
  try {
    if (!core.shouldCapture()) return;

    const endTime = now();
    const duration = endTime - transaction.startTime;
    const apdexT = transaction.apdexT ?? DEFAULT_APDEX_T;

    // Apdex score calculation
    // Satisfied: duration <= T → contributes 1.0
    // Tolerating: T < duration <= 4T → contributes 0.5
    // Frustrated: duration > 4T → contributes 0.0
    let apdexScore: number;
    if (duration <= apdexT) {
      apdexScore = 1.0;
    } else if (duration <= 4 * apdexT) {
      apdexScore = 0.5;
    } else {
      apdexScore = 0.0;
    }

    const completed: Transaction = {
      ...transaction,
      endTime,
      duration,
      apdexScore,
    };

    const event: CinderEvent = {
      id: generateId(),
      type: 'transaction',
      appId: core.config?.appId ?? '',
      sessionId: core.sessionId,
      release: core.config?.release,
      environment: core.config?.environment,
      timestamp: now(),
      transaction: completed,
      user: core.user ?? undefined,
      tags: { ...core.tags },
    };

    sendEvent(event);
    core.log(`Transaction ended: ${transaction.name} — ${duration}ms, apdex: ${apdexScore}`);
  } catch {}
}
