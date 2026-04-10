// ─────────────────────────────────────────────
// Cinder SDK — Breadcrumb Auto-Capture
// Navigation, clicks, console
// ─────────────────────────────────────────────

import { core } from '../core/core';
import { now } from '../core/utils';

let installed = false;

export function installBreadcrumbCapture(): void {
  try {
    if (installed || typeof window === 'undefined') return;
    installed = true;

    // Navigation breadcrumbs
    captureNavigation();

    // Click breadcrumbs
    captureClicks();

    // Console breadcrumbs
    captureConsole();
  } catch {}
}

function captureNavigation(): void {
  try {
    const addNav = (url: string) => {
      core.addBreadcrumb({
        timestamp: now(),
        type: 'navigation',
        category: 'navigation',
        message: `Navigated to ${url}`,
        data: { url },
        level: 'info',
      });
    };

    // Pushstate / replacestate
    const origPush = history.pushState.bind(history);
    history.pushState = function (...args) {
      origPush(...args);
      addNav(window.location.href);
    };

    const origReplace = history.replaceState.bind(history);
    history.replaceState = function (...args) {
      origReplace(...args);
      addNav(window.location.href);
    };

    window.addEventListener('popstate', () => addNav(window.location.href));
  } catch {}
}

function captureClicks(): void {
  try {
    document.addEventListener(
      'click',
      (e: MouseEvent) => {
        try {
          const target = e.target as HTMLElement;
          if (!target) return;

          const tag = target.tagName?.toLowerCase() ?? 'unknown';
          const text = target.textContent?.slice(0, 50) ?? '';
          const id = target.id ? `#${target.id}` : '';
          const cls = target.className
            ? `.${String(target.className).split(' ').slice(0, 2).join('.')}`
            : '';

          core.addBreadcrumb({
            timestamp: now(),
            type: 'click',
            category: 'ui',
            message: `Click on ${tag}${id}${cls}`,
            data: { tagName: tag, text: text.trim() },
            level: 'info',
          });
        } catch {}
      },
      true
    );
  } catch {}
}

function captureConsole(): void {
  try {
    const methods: Array<'log' | 'warn' | 'error' | 'info'> = ['log', 'warn', 'error', 'info'];
    const levelMap: Record<string, 'debug' | 'info' | 'warning' | 'error'> = {
      log: 'debug',
      info: 'info',
      warn: 'warning',
      error: 'error',
    };

    for (const method of methods) {
      const orig = console[method].bind(console);
      console[method] = function (...args: unknown[]) {
        try {
          core.addBreadcrumb({
            timestamp: now(),
            type: 'console',
            category: 'console',
            message: args
              .map((a) => (typeof a === 'string' ? a : JSON.stringify(a)))
              .join(' ')
              .slice(0, 200),
            level: levelMap[method] ?? 'info',
          });
        } catch {}
        orig(...args);
      };
    }
  } catch {}
}
