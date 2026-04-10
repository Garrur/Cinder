// ─────────────────────────────────────────────
// Cinder SDK — IndexedDB Transport Queue
// ─────────────────────────────────────────────

import type { CinderEvent } from '../types';
import { safeStringify } from '../core/utils';

const DB_NAME = 'cinder_queue';
const STORE_NAME = 'events';
const DB_VERSION = 1;

interface QueuedItem {
  id?: number;
  event: CinderEvent;
  attempts: number;
  nextRetry: number;
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        try {
          const db = (e.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains(STORE_NAME)) {
            db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
          }
        } catch {}
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

export async function enqueue(event: CinderEvent): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const item: QueuedItem = { event, attempts: 0, nextRetry: Date.now() };
        store.add(item);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {}
}

export async function dequeue(limit = 20): Promise<Array<QueuedItem & { id: number }>> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();
        req.onsuccess = () => {
          const now = Date.now();
          const items = (req.result as Array<QueuedItem & { id: number }>)
            .filter((i) => i.nextRetry <= now)
            .slice(0, limit);
          resolve(items);
        };
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  } catch {
    return [];
  }
}

export async function removeFromQueue(ids: number[]): Promise<void> {
  try {
    if (!ids.length) return;
    const db = await openDB();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        ids.forEach((id) => store.delete(id));
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {}
}

export async function updateRetry(id: number, attempts: number): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);
        const getReq = store.get(id);
        getReq.onsuccess = () => {
          try {
            const item = getReq.result as QueuedItem & { id: number };
            if (item) {
              // Exponential backoff: 2^attempts * 1000ms, max 30s
              const delay = Math.min(Math.pow(2, attempts) * 1000, 30000);
              item.attempts = attempts;
              item.nextRetry = Date.now() + delay;
              store.put(item);
            }
            resolve();
          } catch {
            resolve();
          }
        };
        getReq.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {}
}

export async function clearQueue(): Promise<void> {
  try {
    const db = await openDB();
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {}
}

export async function clearAllCinderData(): Promise<void> {
  try {
    await clearQueue();
    // Also clear session replay chunks
    const replayDb = await openReplayDB();
    return new Promise((resolve) => {
      try {
        const tx = replayDb.transaction('chunks', 'readwrite');
        tx.objectStore('chunks').clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  } catch {}
}

function openReplayDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    try {
      const req = indexedDB.open('cinder_replay', 1);
      req.onupgradeneeded = (e) => {
        try {
          const db = (e.target as IDBOpenDBRequest).result;
          if (!db.objectStoreNames.contains('chunks')) {
            db.createObjectStore('chunks', { keyPath: 'id', autoIncrement: true });
          }
        } catch {}
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (e) {
      reject(e);
    }
  });
}

const _safeStringify = safeStringify; // keep import alive
void _safeStringify;
