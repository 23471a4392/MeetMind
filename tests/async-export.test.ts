import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { buildReportPayloadAsync, createReportBlobAsync } from '../src/services/exportEngine';

describe('Async export payload and blob helpers (MM-97)', () => {
  it('generates CSV and JSON blobs asynchronously', async () => {
    const db = buildSeedDatabase();
    const payload = await buildReportPayloadAsync('action_items', db);
    expect(payload.csvRows.length).toBe(db.tasks.length);

    const csvOut = await createReportBlobAsync(payload, 'csv');
    expect(csvOut.filename.endsWith('.csv')).toBe(true);
    expect(csvOut.blob.size).toBeGreaterThan(0);

    const jsonOut = await createReportBlobAsync(payload, 'json');
    expect(jsonOut.filename.endsWith('.json')).toBe(true);
  });
});
