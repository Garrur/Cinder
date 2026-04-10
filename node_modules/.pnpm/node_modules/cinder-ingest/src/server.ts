// ─────────────────────────────────────────────
// Cinder Ingest — Express Server
// ─────────────────────────────────────────────

import express from 'express';
import cors from 'cors';
import { initSchema, db } from './db/schema';
import eventsRouter from './routes/events';
import sessionsRouter from './routes/sessions';
import replayRouter from './routes/replay';
import sourcemapsRouter from './routes/sourcemaps';
import alertsRouter from './routes/alerts';
import vitalsRouter from './routes/vitals';
import { startAlertsEngine } from './alerts/engine';

const app = express();
const PORT = parseInt(process.env.PORT ?? '3001', 10);
const startTime = Date.now();

// ─── Middleware ───────────────────────────────
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') ?? '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Cinder-DSN'],
}));

// Parse NDJSON as text for events route
app.use('/v1/events', express.text({ type: 'application/x-ndjson', limit: '10mb' }));
app.use('/v1/events', express.text({ type: 'text/plain', limit: '10mb' }));

// Parse JSON for everything else
app.use(express.json({ limit: '10mb' }));

// ─── Health ───────────────────────────────────
app.get('/v1/health', (_req, res) => {
  try {
    const uptime = Date.now() - startTime;

    // Events per minute
    const oneMinuteAgo = Date.now() - 60000;
    const row = db.prepare(
      'SELECT COUNT(*) as count FROM events WHERE created_at > ?'
    ).get(oneMinuteAgo) as { count: number };

    res.json({
      status: 'ok',
      version: '1.0.0',
      uptime,
      eventsPerMin: row.count,
      database: 'sqlite/wal',
    });
  } catch (err) {
    res.status(503).json({ status: 'error', error: String(err) });
  }
});

// ─── Routes ───────────────────────────────────
app.use('/v1/events', eventsRouter);
app.use('/v1/sessions', sessionsRouter);
app.use('/v1/replay', replayRouter);
app.use('/v1/sourcemaps', sourcemapsRouter);
app.use('/v1/alerts', alertsRouter);
app.use('/v1/vitals', vitalsRouter);

// ─── 404 ──────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ─── Error handler ────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[Server] Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Bootstrap ────────────────────────────────
function bootstrap(): void {
  initSchema();
  startAlertsEngine();

  app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════╗
║  🔥 Cinder Ingest Server             ║
║  Port: ${PORT}                          ║
║  Every crash leaves an ash trail.    ║
╚══════════════════════════════════════╝
    `);
  });
}

bootstrap();

export default app;
