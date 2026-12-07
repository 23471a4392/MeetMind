import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { computeMeetingAttendanceStats } from '../src/services/attendanceAnalytics';

describe('Attendance Analytics Calculator', () => {
  it('computes attended vs absent rates across meetings', () => {
    const db = buildSeedDatabase();
    const mtg = {
      ...db.meetings[0],
      participants: ['Elena Vance', 'Marcus Chen'],
      attendance: { 'Elena Vance': 'Attended' as const, 'Marcus Chen': 'Absent' as const },
    };
    const stats = computeMeetingAttendanceStats([mtg]);
    expect(stats.totalTrackedParticipants).toBe(2);
    expect(stats.attendedCount).toBe(1);
    expect(stats.attendanceRatePercent).toBe(50);
  });
});
