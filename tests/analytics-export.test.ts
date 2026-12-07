import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { buildAnalyticsSummaryCsv } from '../src/services/analyticsExport';

describe('Analytics Summary CSV Exporter', () => {
  it('exports computed KPIs and category distributions to CSV', () => {
    const db = buildSeedDatabase();
    const csv = buildAnalyticsSummaryCsv(db);
    expect(csv).toContain('Section,Metric,Value');
    expect(csv).toContain('Productivity Score (%)');
  });
});
