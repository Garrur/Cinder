// ─────────────────────────────────────────────
// Cinder Ingest — SQLite Database Schema + Init
// ─────────────────────────────────────────────

import Database, { Database as IDatabase } from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DATA_DIR = process.env.DATA_DIR ?? path.join(process.cwd(), 'data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const DB_PATH = path.join(DATA_DIR, 'cinder.db');

export const db: IDatabase = new Database(DB_PATH);

// Enable WAL mode for high throughput
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');
db.pragma('temp_store = MEMORY');
db.pragma('mmap_size = 268435456'); // 256MB

export function initSchema(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      app_id TEXT NOT NULL,
      session_id TEXT NOT NULL,
      type TEXT NOT NULL,
      fingerprint TEXT,
      payload TEXT NOT NULL,
      release TEXT,
      environment TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch('now') * 1000)
    );

    CREATE INDEX IF NOT EXISTS idx_events_app_id ON events(app_id);
    CREATE INDEX IF NOT EXISTS idx_events_session_id ON events(session_id);
    CREATE INDEX IF NOT EXISTS idx_events_type ON events(type);
    CREATE INDEX IF NOT EXISTS idx_events_fingerprint ON events(fingerprint);
    CREATE INDEX IF NOT EXISTS idx_events_created_at ON events(created_at);

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      app_id TEXT NOT NULL,
      started_at INTEGER NOT NULL,
      ended_at INTEGER,
      error_count INTEGER NOT NULL DEFAULT 0,
      replay_available INTEGER NOT NULL DEFAULT 0,
      user_json TEXT,
      environment TEXT,
      release TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_sessions_app_id ON sessions(app_id);
    CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions(started_at);

    CREATE TABLE IF NOT EXISTS vitals (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      app_id TEXT NOT NULL,
      metric TEXT NOT NULL,
      value REAL NOT NULL,
      rating TEXT NOT NULL,
      url TEXT,
      created_at INTEGER NOT NULL DEFAULT (unixepoch('now') * 1000)
    );

    CREATE INDEX IF NOT EXISTS idx_vitals_app_id ON vitals(app_id);
    CREATE INDEX IF NOT EXISTS idx_vitals_metric ON vitals(metric);
    CREATE INDEX IF NOT EXISTS idx_vitals_created_at ON vitals(created_at);

    CREATE TABLE IF NOT EXISTS alerts (
      id TEXT PRIMARY KEY,
      app_id TEXT NOT NULL,
      name TEXT NOT NULL,
      metric TEXT NOT NULL,
      operator TEXT NOT NULL CHECK(operator IN ('gt', 'lt', 'gte', 'lte', 'eq')),
      threshold REAL NOT NULL,
      window_minutes INTEGER NOT NULL DEFAULT 5,
      webhook_url TEXT,
      enabled INTEGER NOT NULL DEFAULT 1,
      last_fired_at INTEGER,
      created_at INTEGER NOT NULL DEFAULT (unixepoch('now') * 1000)
    );

    CREATE INDEX IF NOT EXISTS idx_alerts_app_id ON alerts(app_id);

    CREATE TABLE IF NOT EXISTS source_maps (
      id TEXT PRIMARY KEY,
      app_id TEXT NOT NULL,
      release TEXT NOT NULL,
      filename TEXT NOT NULL,
      map_json TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch('now') * 1000)
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_source_maps_unique ON source_maps(app_id, release, filename);

    CREATE TABLE IF NOT EXISTS rate_limits (
      app_id TEXT PRIMARY KEY,
      count INTEGER NOT NULL DEFAULT 0,
      window_start INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS replay_chunks (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      app_id TEXT NOT NULL,
      chunk_index INTEGER NOT NULL,
      data TEXT NOT NULL,
      created_at INTEGER NOT NULL DEFAULT (unixepoch('now') * 1000)
    );

    CREATE INDEX IF NOT EXISTS idx_replay_session ON replay_chunks(session_id);
  `);

  console.log('[DB] Schema initialized at', DB_PATH);
}

// Initialize schema immediately so prepared statements in routes succeed
initSchema();
