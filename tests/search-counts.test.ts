import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { runGlobalSearch } from '../src/services/searchEngine';
import { countHitsByCategory } from '../src/services/searchCategoryCounts';

describe('Search Category Counts Helper', () => {
  it('counts search hits accurately per category', () => {
    const db = buildSeedDatabase();
    const hits = runGlobalSearch(db, 'Northstar');
    const counts = countHitsByCategory(hits);
    expect(counts.all).toBe(hits.length);
    expect(counts.meeting).toBeGreaterThanOrEqual(1);
  });
});
