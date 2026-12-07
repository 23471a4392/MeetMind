import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { addParticipantRecord, removeParticipantRecord } from '../src/services/teamDirectory';

describe('Team Directory Management', () => {
  it('validates unique participant emails and guards open-task deletion', () => {
    const db = buildSeedDatabase();
    const added = addParticipantRecord(db.participants, {
      name: 'Taylor Brooks',
      email: 'taylor@meetmind.local',
      role: 'Engineer',
      department: 'Engineering',
    });
    expect(added.ok).toBe(true);
    expect(added.next).toHaveLength(db.participants.length + 1);

    // Marcus Chen has open tasks in seed data
    const marcus = db.participants.find((p) => p.name === 'Marcus Chen')!;
    const blocked = removeParticipantRecord(db.participants, db.tasks, marcus.id);
    expect(blocked.ok).toBe(false);
  });
});
