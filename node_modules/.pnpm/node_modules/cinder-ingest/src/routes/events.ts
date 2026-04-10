// ─────────────────────────────────────────────
// Cinder Ingest — Event Routes
// POST /v1/events — NDJSON → validate → SQLite
// ─────────────────────────────────────────────

import { Router, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { db } from '../db/schema';
import { checkRateLimit } from '../db/rateLimit';

const router: Router = Router();

interface RawEvent {
  id?: string;
  type: string;
  appId?: string;
  app_id?: string;
  sessionId?: string;
  session_id?: string;
  fingerprint?: string;
  release?: string;
  environment?: string;
  timestamp?: number;
  error?: unknown;
  vital?: { metric: string; value: number; rating: string; url?: string };
  network?: unknown;
  user?: unknown;
  tags?: Record<string, string>;
  transaction?: unknown;
  data?: unknown;
}

const insertEvent = db.prepare(`
  INSERT OR REPLACE INTO events (id, app_id, session_id, type, fingerprint, payload, release, environment, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const upsertSession = db.prepare(`
  INSERT INTO sessions (id, app_id, started_at, ended_at, error_count, replay_available, user_json, environment, release)
  VALUES (?, ?, ?, NULL, 0, 0, ?, ?, ?)
  ON CONFLICT(id) DO UPDATE SET
    ended_at = ?,
    error_count = error_count + ?,
    user_json = COALESCE(?, user_json)
`);

const insertVital = db.prepare(`
  INSERT OR REPLACE INTO vitals (id, session_id, app_id, metric, value, rating, url, created_at)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

// POST /v1/events
router.post('/', (req: Request, res: Response) => {
  try {
    const body = req.body as string;
    if (!body || typeof body !== 'string') {
      res.status(400).json({ error: 'Expected NDJSON body' });
      return;
    }

    const lines = body.split('\n').filter((l) => l.trim());
    if (!lines.length) {
      res.status(400).json({ error: 'Empty body' });
      return;
    }

    const events: RawEvent[] = [];
    for (const line of lines) {
      try {
        const event = JSON.parse(line) as RawEvent;
        events.push(event);
      } catch {
        // Skip malformed lines
      }
    }

    if (!events.length) {
      res.status(400).json({ error: 'No valid events' });
      return;
    }

    // Rate limit check (use appId from first event)
    const appId = events[0].appId ?? events[0].app_id ?? 'unknown';
    const { allowed, remaining } = checkRateLimit(appId, events.length);

    res.setHeader('X-RateLimit-Remaining', remaining);

    if (!allowed) {
      res.status(429).json({ error: 'Rate limit exceeded' });
      return;
    }

    // Batch insert
    const insertMany = db.transaction((evts: RawEvent[]) => {
      for (const event of evts) {
        const id = event.id ?? uuid();
        const eventAppId = event.appId ?? event.app_id ?? 'unknown';
        const sessionId = event.sessionId ?? event.session_id ?? uuid();
        const now = event.timestamp ?? Date.now();
        const isError = event.type === 'error' || event.type === 'unhandled_rejection';
        const userJson = event.user ? JSON.stringify(event.user) : null;

        insertEvent.run(
          id,
          eventAppId,
          sessionId,
          event.type,
          event.fingerprint ?? null,
          JSON.stringify(event),
          event.release ?? null,
          event.environment ?? null,
          now
        );

        // Upsert session
        upsertSession.run(
          sessionId,
          eventAppId,
          now,
          userJson,
          event.environment ?? null,
          event.release ?? null,
          now, // ended_at update
          isError ? 1 : 0, // error_count increment
          userJson
        );

        // Insert vitals
        if (event.type === 'vital' && event.vital) {
          insertVital.run(
            uuid(),
            sessionId,
            eventAppId,
            event.vital.metric,
            event.vital.value,
            event.vital.rating,
            event.vital.url ?? null,
            now
          );
        }
      }
    });

    insertMany(events);

    res.status(202).json({ accepted: events.length });
  } catch (err) {
    console.error('[Events] Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/events — list events with filters
router.get('/', (req: Request, res: Response) => {
  try {
    const { app_id, type, fingerprint, environment, release, limit = '50', offset = '0', from, to } = req.query;

    let query = 'SELECT * FROM events WHERE 1=1';
    const params: (string | number)[] = [];

    if (app_id) { query += ' AND app_id = ?'; params.push(app_id as string); }
    if (type) { query += ' AND type = ?'; params.push(type as string); }
    if (fingerprint) { query += ' AND fingerprint = ?'; params.push(fingerprint as string); }
    if (environment) { query += ' AND environment = ?'; params.push(environment as string); }
    if (release) { query += ' AND release = ?'; params.push(release as string); }
    if (from) { query += ' AND created_at >= ?'; params.push(parseInt(from as string, 10)); }
    if (to) { query += ' AND created_at <= ?'; params.push(parseInt(to as string, 10)); }

    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit as string, 10), parseInt(offset as string, 10));

    const events = db.prepare(query).all(...params);
    const total = (db.prepare('SELECT COUNT(*) as count FROM events WHERE 1=1').get() as { count: number }).count;

    res.json({ events, total });
  } catch (err) {
    console.error('[Events] GET Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/events/stats — aggregated stats
router.get('/stats', (req: Request, res: Response) => {
  try {
    const { app_id, from, to } = req.query;
    const fromTs = from ? parseInt(from as string, 10) : Date.now() - 86400000;
    const toTs = to ? parseInt(to as string, 10) : Date.now();

    const params: (string | number)[] = [fromTs, toTs];
    let appFilter = '';
    if (app_id) { appFilter = 'AND app_id = ?'; params.push(app_id as string); }

    const totalErrors = db.prepare(`
      SELECT COUNT(*) as count FROM events
      WHERE type IN ('error', 'unhandled_rejection')
      AND created_at BETWEEN ? AND ? ${appFilter}
    `).get(...params) as { count: number };

    const errorRate = db.prepare(`
      SELECT
        CAST(SUM(CASE WHEN type IN ('error', 'unhandled_rejection') THEN 1 ELSE 0 END) AS REAL) /
        NULLIF(COUNT(*), 0) as rate
      FROM events WHERE created_at BETWEEN ? AND ? ${appFilter}
    `).get(...params) as { rate: number };

    const hourlyErrors = db.prepare(`
      SELECT
        (created_at / 3600000) * 3600000 as hour,
        COUNT(*) as count
      FROM events
      WHERE type IN ('error', 'unhandled_rejection')
      AND created_at BETWEEN ? AND ? ${appFilter}
      GROUP BY hour
      ORDER BY hour ASC
    `).all(...params) as Array<{ hour: number; count: number }>;

    const topFingerprints = db.prepare(`
      SELECT fingerprint, COUNT(*) as count, MAX(created_at) as last_seen
      FROM events
      WHERE fingerprint IS NOT NULL
      AND type IN ('error', 'unhandled_rejection')
      AND created_at BETWEEN ? AND ? ${appFilter}
      GROUP BY fingerprint
      ORDER BY count DESC
      LIMIT 10
    `).all(...params) as Array<{ fingerprint: string; count: number; last_seen: number }>;

    res.json({
      totalErrors: totalErrors.count,
      errorRate: errorRate.rate ?? 0,
      hourlyErrors,
      topFingerprints,
    });
  } catch (err) {
    console.error('[Events] Stats Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
