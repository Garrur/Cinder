// ─────────────────────────────────────────────
// Cinder SDK — Error Integration
// Captures window.onerror + unhandledrejection
// ─────────────────────────────────────────────

import type { CinderEvent } from '../types';
import { core } from '../core/core';
import { sendEvent } from '../transport/sender';
import { generateId, buildFingerprint, parseStackTrace, now } from '../core/utils';

let installed = false;

export function installErrorHandlers(): void {
  try {
    if (installed || typeof window === 'undefined') return;
    installed = true;

    // window.onerror
    const prevOnError = window.onerror;
    window.onerror = function (
      message: string | Event,
      source?: string,
      lineno?: number,
      colno?: number,
      error?: Error
    ): boolean {
      try {
        const msg = typeof message === 'string' ? message : 'Script error';
        if (!core.shouldIgnoreError(msg)) {
          captureError(error ?? new Error(msg), source, lineno, colno);
        }
      } catch {}
      if (typeof prevOnError === 'function') {
        return prevOnError.call(this, message, source, lineno, colno, error) as boolean;
      }
      return false;
    };

    // Unhandled promise rejections
    const prevUnhandledRejection = window.onunhandledrejection;
    window.addEventListener('unhandledrejection', (e: PromiseRejectionEvent) => {
      try {
        const error = e.reason;
        const msg = error instanceof Error ? error.message : String(error);
        if (!core.shouldIgnoreError(msg)) {
          captureRejection(error);
        }
      } catch {}
    });

    if (prevUnhandledRejection) {
      window.onunhandledrejection = prevUnhandledRejection;
    }
  } catch {}
}

export function captureError(
  error: Error,
  source?: string,
  lineno?: number,
  colno?: number
): void {
  try {
    if (!core.shouldCapture()) return;

    const frames = error.stack ? parseStackTrace(error.stack) : [];
    const topFrame = frames[0];
    const filename = topFrame?.filename ?? source;
    const fingerprint = buildFingerprint(
      error.name || 'Error',
      error.message,
      filename
    );

    const event: CinderEvent = {
      id: generateId(),
      type: 'error',
      appId: core.config?.appId ?? '',
      sessionId: core.sessionId,
      release: core.config?.release,
      environment: core.config?.environment,
      timestamp: now(),
      fingerprint,
      error: {
        type: error.name || 'Error',
        value: error.message,
        stacktrace: frames.length
          ? frames
          : source
          ? [{ filename: source, lineno, colno, in_app: true }]
          : [],
      },
      breadcrumbs: core.getBreadcrumbs(),
      user: core.user ?? undefined,
      tags: { ...core.tags },
    };

    sendEvent(event);
  } catch {}
}

function captureRejection(reason: unknown): void {
  try {
    if (!core.shouldCapture()) return;

    const error =
      reason instanceof Error
        ? reason
        : new Error(typeof reason === 'string' ? reason : 'Unhandled Promise rejection');

    const frames = error.stack ? parseStackTrace(error.stack) : [];
    const fingerprint = buildFingerprint('UnhandledRejection', error.message);

    const event: CinderEvent = {
      id: generateId(),
      type: 'unhandled_rejection',
      appId: core.config?.appId ?? '',
      sessionId: core.sessionId,
      release: core.config?.release,
      environment: core.config?.environment,
      timestamp: now(),
      fingerprint,
      error: {
        type: 'UnhandledRejection',
        value: error.message,
        stacktrace: frames,
      },
      breadcrumbs: core.getBreadcrumbs(),
      user: core.user ?? undefined,
      tags: { ...core.tags },
    };

    sendEvent(event);
  } catch {}
}

export function uninstallErrorHandlers(): void {
  try {
    installed = false;
    // Note: we can't easily remove listeners without storing refs,
    // but we gate on core.shouldCapture() which checks optOut
  } catch {}
}
