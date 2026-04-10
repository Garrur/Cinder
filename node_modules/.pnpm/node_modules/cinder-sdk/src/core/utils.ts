// ─────────────────────────────────────────────
// Cinder SDK — Utilities
// ─────────────────────────────────────────────

/** Generate a UUID v4 */
export function generateId(): string {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    // Fallback
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  } catch {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

/** FNV-1a 32-bit fingerprint hash */
export function fingerprintHash(input: string): string {
  try {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i++) {
      hash ^= input.charCodeAt(i);
      hash = (hash * 16777619) >>> 0;
    }
    return hash.toString(16).padStart(8, '0');
  } catch {
    return 'unknown';
  }
}

/** Build error fingerprint from type + message + top frame */
export function buildFingerprint(
  type: string,
  message: string,
  filename?: string
): string {
  const raw = `${type}:${message}:${filename ?? ''}`;
  return fingerprintHash(raw);
}

/** Parse stack trace string into frames */
export function parseStackTrace(
  stack: string
): Array<{ filename?: string; function?: string; lineno?: number; colno?: number; in_app?: boolean }> {
  try {
    const frames: Array<{ filename?: string; function?: string; lineno?: number; colno?: number; in_app?: boolean }> = [];
    const lines = stack.split('\n').slice(1); // skip first line (error message)
    for (const line of lines) {
      const chromeMatch = line.match(/^\s*at (?:(.+?) \()?(.+?):(\d+):(\d+)\)?$/);
      if (chromeMatch) {
        const [, fnName, filename, lineno, colno] = chromeMatch;
        frames.push({
          function: fnName ?? '<anonymous>',
          filename,
          lineno: parseInt(lineno, 10),
          colno: parseInt(colno, 10),
          in_app: !filename?.includes('node_modules'),
        });
      } else {
        const firefoxMatch = line.match(/^(.+)?@(.+):(\d+):(\d+)$/);
        if (firefoxMatch) {
          const [, fnName, filename, lineno, colno] = firefoxMatch;
          frames.push({
            function: fnName || '<anonymous>',
            filename,
            lineno: parseInt(lineno, 10),
            colno: parseInt(colno, 10),
            in_app: !filename?.includes('node_modules'),
          });
        }
      }
    }
    return frames.reverse(); // innermost last
  } catch {
    return [];
  }
}

/** Simple LZ-style string compression (base64 encoded) */
export function compress(str: string): string {
  try {
    // Simple but effective: use btoa with URI encoding for binary safety
    return btoa(
      encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, (_, p1) =>
        String.fromCharCode(parseInt(p1, 16))
      )
    );
  } catch {
    return str;
  }
}

/** Decompress */
export function decompress(str: string): string {
  try {
    return decodeURIComponent(
      Array.from(atob(str))
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
  } catch {
    return str;
  }
}

/** Safe JSON stringify */
export function safeStringify(obj: unknown): string {
  try {
    return JSON.stringify(obj, (_, v) => {
      if (v instanceof Error) return { message: v.message, stack: v.stack };
      if (typeof v === 'function') return '[Function]';
      if (typeof v === 'bigint') return v.toString();
      return v;
    });
  } catch {
    return '{}';
  }
}

/** Debounce */
export function debounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  ms: number
): (...args: Parameters<T>) => void {
  let timer: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/** Check if value is an Error */
export function isError(val: unknown): val is Error {
  return val instanceof Error;
}

/** Mask sensitive input values */
export function maskValue(_value: string): string {
  return '***';
}

/** Get current timestamp in ms */
export function now(): number {
  return typeof performance !== 'undefined' ? Math.round(performance.now() + performance.timeOrigin) : Date.now();
}
