import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import {
  applyBulkMeetingDelete,
  applyBulkMeetingStatus,
} from '../src/services/meetingBatchOps';

describe('Meeting Batch Operations', () => {
  it('bulk updates statuses and deletes selected meetings cleanly', () => {
    const db = buildSeedDatabase();
    const ids = [db.meetings[0].id, db.meetings[1].id];

    const archived = applyBulkMeetingStatus(db.meetings, ids, 'Archived');
    expect(archived.filter((m) => ids.includes(m.id)).every((m) => m.status === 'Archived')).toBe(true);

    const deleted = applyBulkMeetingDelete(db.meetings, ids);
    expect(deleted).toHaveLength(db.meetings.length - 2);
  });
});
