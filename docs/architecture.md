# Cinder Architecture

## Overview
Cinder is a lightweight, high-performance structured observability platform tuned specifically for Frontend JavaScript environments. It comprises a lightweight browser SDK, a high-throughput Node.js ingest endpoint, and a React dashboard.

## 1. SDK (`packages/sdk`)
### Constraints
- Zero runtime dependencies (`rrweb` is to be dynamically imported and injected only if session replay is enabled, handled via a separate standalone package block or direct injection).
- Bundle size: strictly < 18KB gzipped.
- Built via Rollup targeting ES2017.

### Transport Strategy (Resilience)
1. Event interceptors (`window.onerror`, fetch patching, `PerformanceObserver`) pass events to `core.ts`.
2. Evaluated against sample rates, drop filters (`ignoreErrors`), and `beforeSend`.
3. Pushed into `sender.ts` batch queue.
4. Flushed via `navigator.sendBeacon` (on page hide) or KeepAlive fetch (every 5s).
5. If transmission fails, pushed into an IndexedDB backing store (`queue.ts`). This retry queue runs on exponential backoff, eventually giving up after max attempts, ensuring events are stored reliably even offline.

## 2. Ingest Server (`packages/ingest`)
Designed for strict reliability and high throughput on a single Node machine without heavy architecture:
- **Express** handles routing and JSON/NDJSON parsing.
- **better-sqlite3** running in `WAL` mode ensures extreme read/write performance suitable for ~2-5K events/sec per core.
- **Source Map Resolution**: Happens asynchronously. Errors are ingested minified, then the viewer backend resolves the frames if a matching `.map` has been uploaded to `source_maps` table.
- **Alerts Engine**: Polling mechanism running via `node-cron`. Scans rolling metrics (e.g. error count) every 1m against user-defined alert thresholds. Maintains `last_fired_at` state to prevent duplicate webhook spam within the debounce window.

## 3. Dashboard (`packages/dashboard`)
Vite + React. UI heavily utilizes modern styling paradigms:
- **Glassmorphism**: overlays, panels, charts (`backdrop-filter`) creating depth.
- **Neumorphism**: interactive elements showing elevated "unpressed" and recessed "pressed" physical states.

## Database Schema Highlights
- `events`: Massive highly indexed table (app_id, fingerprint, session, time). Stored primarily as `JSON` payloads to allow schema-less metric ingestion without altering table structure.
- `sessions`: Updated `ON CONFLICT` per event received. Rollup fields (`error_count`) automatically increment, making dashboard lookups instant.
