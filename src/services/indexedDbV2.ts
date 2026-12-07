import type { MeetMindDatabaseState } from '../types';

export const NORMALIZED_STORES = [
  'meetings',
  'tasks',
  'decisions',
  'notes',
  'transcripts',
  'notifications',
] as const;

export function openNormalizedDb(dbName = 'meetmind_normalized_v2'): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    const req = indexedDB.open(dbName, 2);
    req.onupgradeneeded = () => {
      const db = req.result;
      for (const store of NORMALIZED_STORES) {
        if (!db.objectStoreNames.contains(store)) {
          const objStore = db.createObjectStore(store, { keyPath: 'id' });
          if (store === 'meetings') objStore.createIndex('date', 'date', { unique: false });
          if (store === 'tasks') {
            objStore.createIndex('meetingId', 'meetingId', { unique: false });
            objStore.createIndex('deadline', 'deadline', { unique: false });
          }
          if (store === 'decisions') {
            objStore.createIndex('meetingId', 'meetingId', { unique: false });
          }
        }
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(null);
  });
}

export async function migrateWorkspaceToNormalizedStores(
  state: MeetMindDatabaseState,
  dbName = 'meetmind_normalized_v2'
): Promise<boolean> {
  const db = await openNormalizedDb(dbName);
  if (!db) return false;
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction([...NORMALIZED_STORES], 'readwrite');
    state.meetings.forEach((m) => tx.objectStore('meetings').put(m));
    state.tasks.forEach((t) => tx.objectStore('tasks').put(t));
    state.decisions.forEach((d) => tx.objectStore('decisions').put(d));
    state.notes.forEach((n) => tx.objectStore('notes').put(n));
    state.transcripts.forEach((tr) => tx.objectStore('transcripts').put(tr));
    state.notifications.forEach((nf) => tx.objectStore('notifications').put(nf));
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
  db.close();
  return true;
}
