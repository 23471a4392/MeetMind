import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { applyBulkTaskPriority, applyBulkTaskStatus } from '../src/services/taskBatchOps';

describe('Task Batch Operations', () => {
  it('bulk updates task completion status and priority', () => {
    const db = buildSeedDatabase();
    const ids = [db.tasks[0].id, db.tasks[1].id];

    const completed = applyBulkTaskStatus(db.tasks, ids, 'Completed');
    expect(completed.filter((t) => ids.includes(t.id)).every((t) => t.status === 'Completed')).toBe(
      true
    );

    const urgent = applyBulkTaskPriority(db.tasks, ids, 'Urgent');
    expect(urgent.filter((t) => ids.includes(t.id)).every((t) => t.priority === 'Urgent')).toBe(
      true
    );
  });
});
