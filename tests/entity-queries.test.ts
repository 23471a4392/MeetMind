import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import {
  getDecisionsByMeeting,
  getNoteByMeeting,
  getTasksByMeeting,
  getUpcomingMeetings,
} from '../src/services/entityQueries';

describe('Entity Query Selectors', () => {
  it('queries linked tasks, decisions, notes, and upcoming meetings accurately', () => {
    const db = buildSeedDatabase();
    expect(getTasksByMeeting(db, 'mtg-101').length).toBeGreaterThan(0);
    expect(getDecisionsByMeeting(db, 'mtg-101').length).toBeGreaterThan(0);
    expect(getNoteByMeeting(db, 'mtg-101')?.meetingId).toBe('mtg-101');
    expect(getUpcomingMeetings(db).every((m) => m.status === 'Scheduled')).toBe(true);
  });
});
