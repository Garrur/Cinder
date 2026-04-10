// ─────────────────────────────────────────────
// Cinder Ingest — Alerts Routes + Vitals Routes
// ─────────────────────────────────────────────

import { Router, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { db } from '../db/schema';

const router: Router = Router();

// GET /v1/alerts
router.get('/', (req: Request, res: Response) => {
  try {
    const { app_id } = req.query;
    let query = 'SELECT * FROM alerts WHERE 1=1';
    const params: string[] = [];
    if (app_id) { query += ' AND app_id = ?'; params.push(app_id as string); }
    const alerts = db.prepare(query).all(...params);
    res.json({ alerts });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /v1/alerts
router.post('/', (req: Request, res: Response) => {
  try {
    const { appId, name, metric, operator, threshold, windowMinutes, webhookUrl } = req.body as {
      appId?: string;
      name?: string;
      metric?: string;
      operator?: string;
      threshold?: number;
      windowMinutes?: number;
      webhookUrl?: string;
    };

    if (!appId || !metric || !operator || threshold === undefined) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const id = uuid();
    db.prepare(`
      INSERT INTO alerts (id, app_id, name, metric, operator, threshold, window_minutes, webhook_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, appId, name ?? metric, metric, operator, threshold, windowMinutes ?? 5, webhookUrl ?? null);

    res.status(201).json({ id });
  } catch (err) {
    console.error('[Alerts] POST Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /v1/alerts/:id
router.put('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { enabled, webhookUrl, threshold } = req.body as {
      enabled?: boolean;
      webhookUrl?: string;
      threshold?: number;
    };

    if (enabled !== undefined) db.prepare('UPDATE alerts SET enabled = ? WHERE id = ?').run(enabled ? 1 : 0, id);
    if (webhookUrl !== undefined) db.prepare('UPDATE alerts SET webhook_url = ? WHERE id = ?').run(webhookUrl, id);
    if (threshold !== undefined) db.prepare('UPDATE alerts SET threshold = ? WHERE id = ?').run(threshold, id);

    res.json({ updated: true });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /v1/alerts/:id
router.delete('/:id', (req: Request, res: Response) => {
  try {
    db.prepare('DELETE FROM alerts WHERE id = ?').run(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
