// ─────────────────────────────────────────────
// Cinder SDK — Network Integration
// Patches fetch + XHR, flags slow/failed requests
// ─────────────────────────────────────────────

import type { CinderEvent, NetworkInfo } from '../types';
import { core } from '../core/core';
import { sendEvent } from '../transport/sender';
import { generateId, now } from '../core/utils';

const SLOW_THRESHOLD = 2000; // ms
let installed = false;

function isCinderRequest(url: string): boolean {
  try {
    return !!(core.config?.dsn && url.startsWith(core.config.dsn));
  } catch {
    return false;
  }
}

function sendNetworkEvent(info: NetworkInfo): void {
  try {
    if (!core.shouldCapture()) return;
    if (isCinderRequest(info.url)) return;

    const event: CinderEvent = {
      id: generateId(),
      type: 'network',
      appId: core.config?.appId ?? '',
      sessionId: core.sessionId,
      release: core.config?.release,
      environment: core.config?.environment,
      timestamp: now(),
      network: info,
      user: core.user ?? undefined,
      tags: { ...core.tags },
    };

    // Add breadcrumb
    core.addBreadcrumb({
      timestamp: now(),
      type: 'fetch',
      category: 'network',
      message: `${info.method} ${info.url}`,
      data: {
        status: info.status,
        duration: info.duration,
        slow: info.slow,
        failed: info.failed,
      },
      level: info.failed ? 'error' : info.slow ? 'warning' : 'info',
    });

    // Only send if slow or failed
    if (info.slow || info.failed) {
      sendEvent(event);
    }
  } catch {}
}

export function installNetworkPatches(): void {
  try {
    if (installed || typeof window === 'undefined') return;
    installed = true;

    patchFetch();
    patchXHR();
  } catch {}
}

function patchFetch(): void {
  try {
    if (typeof window.fetch === 'undefined') return;

    const originalFetch = window.fetch.bind(window);
    window.fetch = async function (input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
      const url = typeof input === 'string' ? input : input instanceof URL ? input.href : (input as Request).url;
      const method = init?.method ?? (input instanceof Request ? input.method : 'GET');
      const start = performance.now();

      try {
        const response = await originalFetch(input, init);
        const duration = Math.round(performance.now() - start);

        sendNetworkEvent({
          method: method.toUpperCase(),
          url,
          status: response.status,
          duration,
          slow: duration > SLOW_THRESHOLD,
          failed: response.status >= 400,
        });

        return response;
      } catch (err) {
        const duration = Math.round(performance.now() - start);
        sendNetworkEvent({
          method: method.toUpperCase(),
          url,
          duration,
          slow: duration > SLOW_THRESHOLD,
          failed: true,
        });
        throw err;
      }
    };
  } catch {}
}

function patchXHR(): void {
  try {
    if (typeof XMLHttpRequest === 'undefined') return;

    const OriginalXHR = XMLHttpRequest;
    const originalOpen = OriginalXHR.prototype.open;
    const originalSend = OriginalXHR.prototype.send;

    OriginalXHR.prototype.open = function (
      method: string,
      url: string | URL,
      ...rest: [boolean?, string?, string?]
    ) {
      this._cinderMethod = method;
      this._cinderUrl = typeof url === 'string' ? url : url.href;
      this._cinderStart = 0;
      return originalOpen.call(this, method, url, ...rest);
    };

    OriginalXHR.prototype.send = function (...args) {
      this._cinderStart = performance.now();

      const onReadyStateChange = () => {
        try {
          if (this.readyState === 4) {
            const duration = Math.round(performance.now() - this._cinderStart);
            sendNetworkEvent({
              method: (this._cinderMethod ?? 'GET').toUpperCase(),
              url: this._cinderUrl ?? '',
              status: this.status,
              duration,
              slow: duration > SLOW_THRESHOLD,
              failed: this.status >= 400 || this.status === 0,
            });
          }
        } catch {}
      };

      this.addEventListener('readystatechange', onReadyStateChange);
      return originalSend.apply(this, args);
    };
  } catch {}
}

export function uninstallNetworkPatches(): void {
  installed = false;
}
