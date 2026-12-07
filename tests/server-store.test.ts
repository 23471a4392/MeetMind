import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { InMemoryApiStore } from '../server/src/store';

describe('Server InMemoryApiStore', () => {
  it('supports insert, findById, update, and remove operations', () => {
    const seed = buildSeedDatabase();
    const store = new InMemoryApiStore({ meetings: seed.meetings.slice(0, 2) });

    expect(store.list('meetings')).toHaveLength(2);
    const firstId = seed.meetings[0].id;
    const updated = store.update('meetings', firstId, { title: 'Updated Server Title' });
    expect(updated?.title).toBe('Updated Server Title');

    expect(store.remove('meetings', firstId)).toBe(true);
    expect(store.findById('meetings', firstId)).toBeUndefined();
  });
});
