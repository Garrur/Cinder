// ─────────────────────────────────────────────
// Cinder Ingest — Replay Routes
// POST /v1/replay — store compressed chunk
// ─────────────────────────────────────────────

import { Router, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { db } from '../db/schema';

const router: Router = Router();

// POST /v1/replay
router.post('/', (req: Request, res: Response) => {
  try {
    const { sessionId, appId, chunkIndex, data } = req.body as {
      sessionId?: string;
      appId?: string;
      chunkIndex?: number;
      data?: string;
    };

    if (!sessionId || !appId || data === undefined) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const id = uuid();
    db.prepare(`
      INSERT INTO replay_chunks (id, session_id, app_id, chunk_index, data, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(id, sessionId, appId, chunkIndex ?? 0, data, Date.now());

    // Mark session as having replay
    db.prepare('UPDATE sessions SET replay_available = 1 WHERE id = ?').run(sessionId);

    res.status(202).json({ id });
  } catch (err) {
    console.error('[Replay] Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/replay/:sessionId
router.get('/:sessionId', (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const chunks = db.prepare(`
      SELECT * FROM replay_chunks WHERE session_id = ? ORDER BY chunk_index ASC
    `).all(sessionId);

    res.json({ chunks });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
