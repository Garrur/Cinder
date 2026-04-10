// ─────────────────────────────────────────────
// Cinder SDK — Core State Manager
// ─────────────────────────────────────────────

import type { CinderConfig, UserInfo, Breadcrumb, CinderEvent } from '../types';
import { generateId } from './utils';

const OPT_OUT_KEY = 'cinder_opt_out';
const SESSION_KEY = 'cinder_session_id';

export class CinderCore {
  config: CinderConfig | null = null;
  sessionId: string = '';
  user: UserInfo | null = null;
  tags: Record<string, string> = {};
  breadcrumbs: Breadcrumb[] = [];
  private _initialized = false;

  init(config: CinderConfig): void {
    try {
      if (this._initialized) return;
      this.config = {
        sampleRate: 1.0,
        environment: 'production',
        sessionReplay: false,
        maskInputs: true,
        debug: false,
        ...config,
      };
      this.sessionId = this._getOrCreateSessionId();
      this._initialized = true;
    } catch (e) {
      // Never throw into host app
    }
  }

  get initialized(): boolean {
    return this._initialized;
  }

  isOptedOut(): boolean {
    try {
      return localStorage.getItem(OPT_OUT_KEY) === '1';
    } catch {
      return false;
    }
  }

  optOut(): void {
    try {
      localStorage.setItem(OPT_OUT_KEY, '1');
    } catch {}
  }

  optIn(): void {
    try {
      localStorage.removeItem(OPT_OUT_KEY);
    } catch {}
  }

  shouldCapture(): boolean {
    if (!this._initialized || !this.config) return false;
    if (this.isOptedOut()) return false;
    if (Math.random() > (this.config.sampleRate ?? 1.0)) return false;
    return true;
  }

  addBreadcrumb(crumb: Breadcrumb): void {
    try {
      this.breadcrumbs.push(crumb);
      // Keep last 25
      if (this.breadcrumbs.length > 25) {
        this.breadcrumbs = this.breadcrumbs.slice(-25);
      }
    } catch {}
  }

  getBreadcrumbs(): Breadcrumb[] {
    return [...this.breadcrumbs];
  }

  setUser(user: UserInfo): void {
    this.user = user;
  }

  addTag(key: string, value: string): void {
    this.tags[key] = value;
  }

  applyBeforeSend(event: CinderEvent): CinderEvent | null {
    try {
      if (!this.config?.beforeSend) return event;
      const result = this.config.beforeSend(event);
      if (result === null || result === false) return null;
      return result;
    } catch {
      return event;
    }
  }

  shouldIgnoreError(message: string): boolean {
    try {
      if (!this.config?.ignoreErrors?.length) return false;
      return this.config.ignoreErrors.some((pattern) => {
        if (typeof pattern === 'string') return message.includes(pattern);
        if (pattern instanceof RegExp) return pattern.test(message);
        return false;
      });
    } catch {
      return false;
    }
  }

  log(...args: unknown[]): void {
    if (this.config?.debug) {
      console.log('[Cinder]', ...args);
    }
  }

  private _getOrCreateSessionId(): string {
    try {
      const existing = sessionStorage.getItem(SESSION_KEY);
      if (existing) return existing;
      const id = generateId();
      sessionStorage.setItem(SESSION_KEY, id);
      return id;
    } catch {
      return generateId();
    }
  }
}

export const core = new CinderCore();
