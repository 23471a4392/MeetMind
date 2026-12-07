import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import {
  migrateWorkspaceToNormalizedStores,
  openNormalizedDb,
} from '../src/services/indexedDbV2';

describe('Normalized IndexedDB v2 Migration', () => {
  it('migrates workspace entities into normalized indexed object stores', async () => {
    const seed = buildSeedDatabase();
    const ok = await migrateWorkspaceToNormalizedStores(seed, 'meetmind_v2_test');
    expect(ok).toBe(true);

    const db = await openNormalizedDb('meetmind_v2_test');
    expect(db).not.toBeNull();
    if (db) {
      const count = await new Promise<number>((resolve) => {
        const tx = db.transaction('meetings', 'readonly');
        const req = tx.objectStore('meetings').count();
        req.onsuccess = () => resolve(req.result);
      });
      expect(count).toBe(seed.meetings.length);
      db.close();
    }
  });
});
