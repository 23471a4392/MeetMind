import { buildSeedDatabase, createDemoUser, DEFAULT_PREFERENCES } from '../data/seedData';
import type {
  AudioRecordingRecord,
  MeetMindDatabaseState,
  UserPreferences,
  UserProfile,
} from '../types';

const DB_NAME = 'meetmind_local_db';
const DB_VERSION = 1;
const STORE_STATE = 'workspace_state';
const STORE_AUDIO = 'audio_recordings';
const STATE_KEY = 'primary_workspace';

const LS_PREFS_KEY = 'meetmind_preferences_v1';
const LS_USERS_KEY = 'meetmind_demo_users_v1';
const LS_SESSION_KEY = 'meetmind_demo_session_v1';
const LS_FALLBACK_STATE_KEY = 'meetmind_workspace_fallback_v1';

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_STATE)) {
          db.createObjectStore(STORE_STATE);
        }
        if (!db.objectStoreNames.contains(STORE_AUDIO)) {
          db.createObjectStore(STORE_AUDIO, { keyPath: 'id' });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export interface StorageDiagnostics {
  quotaSupported: boolean;
  usageBytes: number;
  quotaBytes: number;
  audioCount: number;
  audioBytes: number;
}

export interface DataRepository {
  loadWorkspaceState(): Promise<MeetMindDatabaseState>;
  saveWorkspaceState(state: MeetMindDatabaseState): Promise<void>;
  resetDemoWorkspace(): Promise<MeetMindDatabaseState>;
  saveAudioRecording(record: AudioRecordingRecord): Promise<void>;
  getAudioRecording(id: string): Promise<AudioRecordingRecord | null>;
  listAudioRecordings(): Promise<AudioRecordingRecord[]>;
  deleteAudioRecording(id: string): Promise<void>;
  pruneOrphanedAudioRecordings(referencedIds: string[]): Promise<number>;
  getStorageDiagnostics(): Promise<StorageDiagnostics>;
  loadPreferences(): UserPreferences;
  savePreferences(prefs: UserPreferences): void;
  listUsers(): UserProfile[];
  saveUsers(users: UserProfile[]): void;
  getCurrentSessionUserId(): string | null;
  setCurrentSessionUserId(userId: string | null): void;
}

class LocalFirstRepository implements DataRepository {
  async loadWorkspaceState(): Promise<MeetMindDatabaseState> {
    const db = await openDatabase();
    if (db) {
      const stored = await new Promise<MeetMindDatabaseState | null>((resolve) => {
        try {
          const tx = db.transaction(STORE_STATE, 'readonly');
          const store = tx.objectStore(STORE_STATE);
          const req = store.get(STATE_KEY);
          req.onsuccess = () => resolve((req.result as MeetMindDatabaseState) ?? null);
          req.onerror = () => resolve(null);
        } catch {
          resolve(null);
        }
      });
      if (stored && Array.isArray(stored.meetings)) {
        return stored;
      }
      const seeded = buildSeedDatabase();
      await this.saveWorkspaceState(seeded);
      return seeded;
    }

    // Fallback to LocalStorage if IndexedDB is unavailable
    try {
      const raw = localStorage.getItem(LS_FALLBACK_STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as MeetMindDatabaseState;
        if (parsed && Array.isArray(parsed.meetings)) return parsed;
      }
    } catch {
      // ignore parse errors and re-seed
    }
    const seeded = buildSeedDatabase();
    await this.saveWorkspaceState(seeded);
    return seeded;
  }

  async saveWorkspaceState(state: MeetMindDatabaseState): Promise<void> {
    const db = await openDatabase();
    if (db) {
      await new Promise<void>((resolve, reject) => {
        try {
          const tx = db.transaction(STORE_STATE, 'readwrite');
          tx.objectStore(STORE_STATE).put(state, STATE_KEY);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        } catch (err) {
          reject(err);
        }
      });
    }
    try {
      localStorage.setItem(LS_FALLBACK_STATE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors on fallback mirror
    }
  }

  async resetDemoWorkspace(): Promise<MeetMindDatabaseState> {
    const seeded = buildSeedDatabase();
    await this.saveWorkspaceState(seeded);
    return seeded;
  }

  async saveAudioRecording(record: AudioRecordingRecord): Promise<void> {
    const db = await openDatabase();
    if (!db) return;
    await new Promise<void>((resolve, reject) => {
      try {
        const tx = db.transaction(STORE_AUDIO, 'readwrite');
        tx.objectStore(STORE_AUDIO).put(record);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      } catch (err) {
        reject(err);
      }
    });
  }

  async getAudioRecording(id: string): Promise<AudioRecordingRecord | null> {
    const db = await openDatabase();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_AUDIO, 'readonly');
        const req = tx.objectStore(STORE_AUDIO).get(id);
        req.onsuccess = () => resolve((req.result as AudioRecordingRecord) ?? null);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
  }

  async listAudioRecordings(): Promise<AudioRecordingRecord[]> {
    const db = await openDatabase();
    if (!db) return [];
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(STORE_AUDIO, 'readonly');
        const req = tx.objectStore(STORE_AUDIO).getAll();
        req.onsuccess = () => resolve((req.result as AudioRecordingRecord[]) ?? []);
        req.onerror = () => resolve([]);
      } catch {
        resolve([]);
      }
    });
  }

  async deleteAudioRecording(id: string): Promise<void> {
    const db = await openDatabase();
    if (!db) return;
    await new Promise<void>((resolve) => {
      try {
        const tx = db.transaction(STORE_AUDIO, 'readwrite');
        tx.objectStore(STORE_AUDIO).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }

  async pruneOrphanedAudioRecordings(referencedIds: string[]): Promise<number> {
    const keep = new Set(referencedIds);
    const recordings = await this.listAudioRecordings();
    let removed = 0;
    for (const rec of recordings) {
      if (!keep.has(rec.id)) {
        await this.deleteAudioRecording(rec.id);
        removed += 1;
      }
    }
    return removed;
  }

  async getStorageDiagnostics(): Promise<StorageDiagnostics> {
    const recordings = await this.listAudioRecordings();
    const audioBytes = recordings.reduce((sum, r) => sum + (r.blob?.size ?? 0), 0);
    if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.estimate === 'function') {
      try {
        const est = await navigator.storage.estimate();
        return {
          quotaSupported: true,
          usageBytes: est.usage ?? 0,
          quotaBytes: est.quota ?? 0,
          audioCount: recordings.length,
          audioBytes,
        };
      } catch {
        // fall through to unsupported fallback
      }
    }
    return {
      quotaSupported: false,
      usageBytes: audioBytes,
      quotaBytes: 0,
      audioCount: recordings.length,
      audioBytes,
    };
  }

  loadPreferences(): UserPreferences {
    try {
      const raw = localStorage.getItem(LS_PREFS_KEY);
      if (!raw) return DEFAULT_PREFERENCES;
      const parsed = JSON.parse(raw) as Partial<UserPreferences>;
      return {
        ...DEFAULT_PREFERENCES,
        ...parsed,
        notifications: {
          ...DEFAULT_PREFERENCES.notifications,
          ...(parsed.notifications ?? {}),
        },
      };
    } catch {
      return DEFAULT_PREFERENCES;
    }
  }

  savePreferences(prefs: UserPreferences): void {
    try {
      localStorage.setItem(LS_PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage errors
    }
  }

  listUsers(): UserProfile[] {
    try {
      const raw = localStorage.getItem(LS_USERS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as UserProfile[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fall through to seed user
    }
    const demoUsers = [createDemoUser()];
    this.saveUsers(demoUsers);
    return demoUsers;
  }

  saveUsers(users: UserProfile[]): void {
    try {
      localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
    } catch {
      // ignore storage errors
    }
  }

  getCurrentSessionUserId(): string | null {
    try {
      return localStorage.getItem(LS_SESSION_KEY);
    } catch {
      return null;
    }
  }

  setCurrentSessionUserId(userId: string | null): void {
    try {
      if (userId) {
        localStorage.setItem(LS_SESSION_KEY, userId);
      } else {
        localStorage.removeItem(LS_SESSION_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }
}

export const dataRepository: DataRepository = new LocalFirstRepository();
