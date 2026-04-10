// ─────────────────────────────────────────────
// Cinder SDK — Transport Layer
// Sends events via Beacon API with fetch keepalive fallback
// Batches every 5s or 20 events, retries from IndexedDB
// ─────────────────────────────────────────────

import type { CinderEvent } from '../types';
import { core } from '../core/core';
import { safeStringify } from '../core/utils';
import { enqueue, dequeue, removeFromQueue, updateRetry } from './queue';

const BATCH_SIZE = 20;
const FLUSH_INTERVAL = 5000;

let batch: CinderEvent[] = [];
let flushTimer: ReturnType<typeof setInterval> | null = null;

export function initTransport(): void {
  try {
    if (flushTimer) return;
    flushTimer = setInterval(() => {
      void flushBatch();
      void flushRetryQueue();
    }, FLUSH_INTERVAL);

    // Flush on page hide
    if (typeof window !== 'undefined') {
      window.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') {
          void flushBatch(true);
        }
      });
      window.addEventListener('pagehide', () => {
        void flushBatch(true);
      });
    }
  } catch {}
}

export function sendEvent(event: CinderEvent): void {
  try {
    if (!core.shouldCapture()) return;
    const processed = core.applyBeforeSend(event);
    if (!processed) return;

    batch.push(processed);
    core.log('Event queued:', processed.type, processed.id);

    if (batch.length >= BATCH_SIZE) {
      void flushBatch();
    }
  } catch {}
}

async function flushBatch(useBeacon = false): Promise<void> {
  try {
    if (!batch.length) return;
    const toSend = batch.splice(0, batch.length);
    await transmit(toSend, useBeacon);
  } catch {}
}

async function transmit(events: CinderEvent[], useBeacon = false): Promise<void> {
  try {
    const dsn = core.config?.dsn;
    if (!dsn) return;

    const url = `${dsn.replace(/\/$/, '')}/events`;
    const body = events.map((e) => safeStringify(e)).join('\n');
    const blob = new Blob([body], { type: 'application/x-ndjson' });

    core.log(`Transmitting ${events.length} events to ${url}`);

    // Try Beacon first
    if (useBeacon && typeof navigator !== 'undefined' && navigator.sendBeacon) {
      const sent = navigator.sendBeacon(url, blob);
      if (sent) return;
    }

    // Fetch keepalive fallback
    const res = await fetch(url, {
      method: 'POST',
      body: blob,
      headers: { 'Content-Type': 'application/x-ndjson' },
      keepalive: true,
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
  } catch (err) {
    core.log('Transmit failed, queuing for retry:', err);
    // Queue each event individually for retry
    for (const event of events) {
      await enqueue(event);
    }
  }
}

async function flushRetryQueue(): Promise<void> {
  try {
    const items = await dequeue(BATCH_SIZE);
    if (!items.length) return;

    const events = items.map((i) => i.event);
    const dsn = core.config?.dsn;
    if (!dsn) return;

    const url = `${dsn.replace(/\/$/, '')}/events`;
    const body = events.map((e) => safeStringify(e)).join('\n');

    try {
      const res = await fetch(url, {
        method: 'POST',
        body,
        headers: { 'Content-Type': 'application/x-ndjson' },
      });

      if (res.ok) {
        await removeFromQueue(items.map((i) => i.id as number));
        core.log(`Retry: sent ${items.length} queued events`);
      } else {
        for (const item of items) {
          if ((item.attempts ?? 0) >= 3) {
            await removeFromQueue([item.id as number]);
          } else {
            await updateRetry(item.id as number, (item.attempts ?? 0) + 1);
          }
        }
      }
    } catch {
      for (const item of items) {
        if ((item.attempts ?? 0) >= 3) {
          await removeFromQueue([item.id as number]);
        } else {
          await updateRetry(item.id as number, (item.attempts ?? 0) + 1);
        }
      }
    }
  } catch {}
}
