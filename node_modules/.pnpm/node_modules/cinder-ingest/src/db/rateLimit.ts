// ─────────────────────────────────────────────
// Cinder Ingest — Rate Limiter (sliding window)
// 1000 events/min per appId
// ─────────────────────────────────────────────

import { db } from '../db/schema';

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_EVENTS = 1000;

export function checkRateLimit(appId: string, count = 1): { allowed: boolean; remaining: number } {
  try {
    const now = Date.now();
    const row = db.prepare('SELECT count, window_start FROM rate_limits WHERE app_id = ?').get(appId) as
      | { count: number; window_start: number }
      | undefined;

    if (!row || now - row.window_start > WINDOW_MS) {
      // New window
      db.prepare(`
        INSERT INTO rate_limits (app_id, count, window_start)
        VALUES (?, ?, ?)
        ON CONFLICT(app_id) DO UPDATE SET count = ?, window_start = ?
      `).run(appId, count, now, count, now);
      return { allowed: true, remaining: MAX_EVENTS - count };
    }

    const newCount = row.count + count;
    if (newCount > MAX_EVENTS) {
      return { allowed: false, remaining: 0 };
    }

    db.prepare('UPDATE rate_limits SET count = ? WHERE app_id = ?').run(newCount, appId);
    return { allowed: true, remaining: MAX_EVENTS - newCount };
  } catch {
    return { allowed: true, remaining: MAX_EVENTS };
  }
}
