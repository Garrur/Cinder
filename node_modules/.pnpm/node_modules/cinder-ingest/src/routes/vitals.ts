// ─────────────────────────────────────────────
// Cinder Ingest — Vitals Routes
// ─────────────────────────────────────────────

import { Router, Request, Response } from 'express';
import { db } from '../db/schema';

const router: Router = Router();

// GET /v1/vitals
router.get('/', (req: Request, res: Response) => {
  try {
    const { app_id, metric, from, to, limit = '100' } = req.query;
    const fromTs = from ? parseInt(from as string, 10) : Date.now() - 86400000;
    const toTs = to ? parseInt(to as string, 10) : Date.now();

    let query = 'SELECT * FROM vitals WHERE created_at BETWEEN ? AND ?';
    const params: (string | number)[] = [fromTs, toTs];

    if (app_id) { query += ' AND app_id = ?'; params.push(app_id as string); }
    if (metric) { query += ' AND metric = ?'; params.push(metric as string); }
    query += ' ORDER BY created_at DESC LIMIT ?';
    params.push(parseInt(limit as string, 10));

    const vitals = db.prepare(query).all(...params);
    res.json({ vitals });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/vitals/percentiles
router.get('/percentiles', (req: Request, res: Response) => {
  try {
    const { app_id, from, to } = req.query;
    const fromTs = from ? parseInt(from as string, 10) : Date.now() - 86400000 * 7;
    const toTs = to ? parseInt(to as string, 10) : Date.now();

    let filter = 'created_at BETWEEN ? AND ?';
    const params: (string | number)[] = [fromTs, toTs];
    if (app_id) { filter += ' AND app_id = ?'; params.push(app_id as string); }

    const metrics = ['LCP', 'INP', 'CLS', 'TTFB', 'FCP'];
    const result: Record<string, Record<string, number>> = {};

    for (const m of metrics) {
      const rows = db.prepare(`
        SELECT value FROM vitals WHERE metric = ? AND ${filter} ORDER BY value ASC
      `).all(m, ...params) as Array<{ value: number }>;

      const values = rows.map((r) => r.value);
      const p = (pct: number) => {
        if (!values.length) return 0;
        const idx = Math.floor(values.length * pct);
        return values[Math.min(idx, values.length - 1)];
      };

      result[m] = { p50: p(0.5), p75: p(0.75), p95: p(0.95), p99: p(0.99), count: values.length };
    }

    res.json({ percentiles: result });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
