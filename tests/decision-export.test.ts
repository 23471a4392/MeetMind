import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { exportDecisionsToCsv } from '../src/services/decisionExport';

describe('Decision Register CSV Export', () => {
  it('serializes decisions with formula injection protection', () => {
    const db = buildSeedDatabase();
    const tweaked = [{ ...db.decisions[0], title: '=HYPERLINK("http://evil")' }];
    const csv = exportDecisionsToCsv(tweaked, db.meetings);
    expect(csv).toContain("'=HYPERLINK");
  });
});
