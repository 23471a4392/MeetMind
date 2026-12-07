import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { buildDecisionImpactMatrix } from '../src/services/decisionMatrix';

describe('Decision Impact Matrix', () => {
  it('aggregates all seeded decisions across impact and status buckets', () => {
    const db = buildSeedDatabase();
    const matrix = buildDecisionImpactMatrix(db.decisions);
    expect(matrix).toHaveLength(4);
    const sum = matrix.reduce((acc, row) => acc + row.total, 0);
    expect(sum).toBe(db.decisions.length);
  });
});
