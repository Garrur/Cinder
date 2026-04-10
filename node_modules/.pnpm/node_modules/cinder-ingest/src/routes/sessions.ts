// ─────────────────────────────────────────────
// Cinder Ingest — Session Routes
// ─────────────────────────────────────────────

import { Router, Request, Response } from 'express';
import { db } from '../db/schema';
import path from 'path';
import fs from 'fs';

const router: Router = Router();
const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), 'data');

// GET /v1/sessions
router.get('/', (req: Request, res: Response) => {
  try {
    const { app_id, limit = '50', offset = '0' } = req.query;
    let query = 'SELECT * FROM sessions WHERE 1=1';
    const params: (string | number)[] = [];

    if (app_id) { query += ' AND app_id = ?'; params.push(app_id as string); }
    query += ' ORDER BY started_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit as string, 10), parseInt(offset as string, 10));

    const sessions = db.prepare(query).all(...params);
    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/sessions/:id
router.get('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const session = db.prepare('SELECT * FROM sessions WHERE id = ?').get(id);
    if (!session) { res.status(404).json({ error: 'Session not found' }); return; }

    const events = db.prepare('SELECT * FROM events WHERE session_id = ? ORDER BY created_at ASC').all(id);
    const vitals = db.prepare('SELECT * FROM vitals WHERE session_id = ?').all(id);

    res.json({ session, events, vitals });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /v1/sessions/:id — GDPR
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleteAll = db.transaction(() => {
      db.prepare('DELETE FROM events WHERE session_id = ?').run(id);
      db.prepare('DELETE FROM vitals WHERE session_id = ?').run(id);
      db.prepare('DELETE FROM replay_chunks WHERE session_id = ?').run(id);
      db.prepare('DELETE FROM sessions WHERE id = ?').run(id);
    });

    deleteAll();

    // Also delete replay files if any
    try {
      const replayDir = path.join(DATA_DIR, 'replays', id);
      if (fs.existsSync(replayDir)) {
        fs.rmSync(replayDir, { recursive: true, force: true });
      }
    } catch {}

    res.json({ deleted: true, sessionId: id });
  } catch (err) {
    console.error('[Sessions] DELETE Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
