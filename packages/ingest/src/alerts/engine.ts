// ─────────────────────────────────────────────
// Cinder Ingest — Alerts Engine
// node-cron 60s interval, Slack webhook, dedup
// ─────────────────────────────────────────────

import cron from 'node-cron';
import { db } from '../db/schema';

interface Alert {
  id: string;
  app_id: string;
  name: string;
  metric: string;
  operator: string;
  threshold: number;
  window_minutes: number;
  webhook_url: string | null;
  enabled: number;
  last_fired_at: number | null;
}

function compare(value: number, operator: string, threshold: number): boolean {
  switch (operator) {
    case 'gt': return value > threshold;
    case 'lt': return value < threshold;
    case 'gte': return value >= threshold;
    case 'lte': return value <= threshold;
    case 'eq': return value === threshold;
    default: return false;
  }
}

async function fireWebhook(alert: Alert, value: number): Promise<void> {
  if (!alert.webhook_url) return;
  try {
    const body = JSON.stringify({
      text: `🔥 *Cinder Alert: ${alert.name}*\n>${alert.metric} is ${value} (threshold: ${alert.operator} ${alert.threshold})\nApp: \`${alert.app_id}\``,
      alert: {
        id: alert.id,
        name: alert.name,
        metric: alert.metric,
        value,
        threshold: alert.threshold,
        appId: alert.app_id,
      },
    });

    await fetch(alert.webhook_url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });

    console.log(`[Alerts] Fired: ${alert.name} (${alert.metric} = ${value})`);
  } catch (err) {
    console.error('[Alerts] Webhook error:', err);
  }
}

async function evaluateAlerts(): Promise<void> {
  try {
    const alerts = db.prepare('SELECT * FROM alerts WHERE enabled = 1').all() as Alert[];
    const now = Date.now();

    for (const alert of alerts) {
      try {
        // Dedup: don't fire within the window
        if (alert.last_fired_at && now - alert.last_fired_at < alert.window_minutes * 60 * 1000) {
          continue;
        }

        const windowStart = now - alert.window_minutes * 60 * 1000;
        let value: number | null = null;

        if (alert.metric === 'error_count') {
          const row = db.prepare(`
            SELECT COUNT(*) as count FROM events
            WHERE app_id = ? AND type IN ('error', 'unhandled_rejection')
            AND created_at > ?
          `).get(alert.app_id, windowStart) as { count: number };
          value = row.count;
        } else if (['LCP', 'INP', 'CLS', 'TTFB', 'FCP'].includes(alert.metric)) {
          const rows = db.prepare(`
            SELECT value FROM vitals
            WHERE app_id = ? AND metric = ? AND created_at > ?
            ORDER BY value ASC
          `).all(alert.app_id, alert.metric, windowStart) as Array<{ value: number }>;

          if (rows.length) {
            // Use p75
            const idx = Math.floor(rows.length * 0.75);
            value = rows[Math.min(idx, rows.length - 1)].value;
          }
        } else if (alert.metric === 'error_rate') {
          const row = db.prepare(`
            SELECT
              CAST(SUM(CASE WHEN type IN ('error', 'unhandled_rejection') THEN 1 ELSE 0 END) AS REAL) /
              NULLIF(COUNT(*), 0) as rate
            FROM events WHERE app_id = ? AND created_at > ?
          `).get(alert.app_id, windowStart) as { rate: number };
          value = row.rate ?? 0;
        }

        if (value !== null && compare(value, alert.operator, alert.threshold)) {
          await fireWebhook(alert, value);
          db.prepare('UPDATE alerts SET last_fired_at = ? WHERE id = ?').run(now, alert.id);
        }
      } catch (err) {
        console.error(`[Alerts] Error evaluating alert ${alert.id}:`, err);
      }
    }
  } catch (err) {
    console.error('[Alerts] Engine error:', err);
  }
}

export function startAlertsEngine(): void {
  // Run every 60 seconds
  cron.schedule('* * * * *', () => {
    void evaluateAlerts();
  });
  console.log('[Alerts] Engine started (60s interval)');
}
