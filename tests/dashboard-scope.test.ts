import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { filterTasksForOwner } from '../src/services/dashboardScope';

describe('Dashboard Task Owner Scope', () => {
  it('filters action items to current user when scope is mine', () => {
    const db = buildSeedDatabase();
    const mine = filterTasksForOwner(db.tasks, 'mine', 'Elena Vance');
    expect(mine.length).toBeGreaterThan(0);
    expect(mine.every((t) => t.assignee === 'Elena Vance')).toBe(true);
  });
});
