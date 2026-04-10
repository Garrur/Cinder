// ─────────────────────────────────────────────
// Cinder Ingest — Source Maps Routes
// Upload, resolve minified stacks
// ─────────────────────────────────────────────

import { Router, Request, Response } from 'express';
import { v4 as uuid } from 'uuid';
import { SourceMapConsumer } from 'source-map';
import { db } from '../db/schema';

const router: Router = Router();

// POST /v1/sourcemaps — upload
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { appId, release, filename, map } = req.body as {
      appId?: string;
      release?: string;
      filename?: string;
      map?: unknown;
    };

    if (!appId || !release || !filename || !map) {
      res.status(400).json({ error: 'Missing required fields: appId, release, filename, map' });
      return;
    }

    const id = uuid();
    const mapJson = typeof map === 'string' ? map : JSON.stringify(map);

    db.prepare(`
      INSERT INTO source_maps (id, app_id, release, filename, map_json, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(app_id, release, filename) DO UPDATE SET map_json = ?, created_at = ?
    `).run(id, appId, release, filename, mapJson, Date.now(), mapJson, Date.now());

    res.status(201).json({ id, appId, release, filename });
  } catch (err) {
    console.error('[SourceMaps] POST Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /v1/sourcemaps
router.get('/', (req: Request, res: Response) => {
  try {
    const { app_id, release } = req.query;
    let query = 'SELECT id, app_id, release, filename, created_at FROM source_maps WHERE 1=1';
    const params: string[] = [];
    if (app_id) { query += ' AND app_id = ?'; params.push(app_id as string); }
    if (release) { query += ' AND release = ?'; params.push(release as string); }
    const maps = db.prepare(query).all(...params);
    res.json({ sourceMaps: maps });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /v1/sourcemaps/resolve — resolve a minified position
router.post('/resolve', async (req: Request, res: Response): Promise<void> => {
  try {
    const { appId, release, filename, line, column } = req.body as {
      appId?: string;
      release?: string;
      filename?: string;
      line?: number;
      column?: number;
    };

    if (!appId || !release || !filename || line === undefined || column === undefined) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const mapRow = db.prepare(`
      SELECT map_json FROM source_maps WHERE app_id = ? AND release = ? AND filename = ?
    `).get(appId, release, filename) as { map_json: string } | undefined;

    if (!mapRow) {
      res.status(404).json({ error: 'Source map not found' });
      return;
    }

    const consumer = await new SourceMapConsumer(JSON.parse(mapRow.map_json));
    const position = consumer.originalPositionFor({ line, column });
    consumer.destroy();

    res.json({ original: position });
  } catch (err) {
    console.error('[SourceMaps] Resolve Error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
