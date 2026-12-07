import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { computeTaskSummaryStats } from '../src/services/taskSummary';

describe('Task Summary Strip Calculator', () => {
  it('computes accurate task summary counts and completion percentage', () => {
    const db = buildSeedDatabase();
    const stats = computeTaskSummaryStats(db.tasks);
    expect(stats.total).toBe(db.tasks.length);
    expect(stats.completed).toBeGreaterThan(0);
    expect(stats.completionPercent).toBeGreaterThan(0);
    expect(stats.completionPercent).toBeLessThanOrEqual(100);
  });
});
