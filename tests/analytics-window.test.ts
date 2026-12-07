import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { filterMeetingsByWindow, filterTasksByWindow } from '../src/services/analyticsWindow';

describe('Analytics Timeframe Window Filter', () => {
  it('filters meetings and tasks by 14d, 30d, and all windows', () => {
    const db = buildSeedDatabase();
    const allM = filterMeetingsByWindow(db.meetings, 'all');
    const win14 = filterMeetingsByWindow(db.meetings, '14d');
    expect(win14.length).toBeLessThanOrEqual(allM.length);
    expect(filterTasksByWindow(db.tasks, '30d').length).toBeGreaterThan(0);
  });
});
