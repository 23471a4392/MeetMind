import { describe, expect, it } from 'vitest';
import { convertSummaryLinesToTasks } from '../src/services/batchTaskCreator';

describe('Batch Task Creator from Notes', () => {
  it('extracts assignees and creates structured ActionItem inputs', () => {
    const tasks = convertSummaryLinesToTasks(
      ['Marcus Chen: Finalize storage repository', 'Verify dark mode badges'],
      ['Elena Vance', 'Marcus Chen'],
      'mtg-101'
    );
    expect(tasks).toHaveLength(2);
    expect(tasks[0].assignee).toBe('Marcus Chen');
    expect(tasks[0].title).toBe('Finalize storage repository');
    expect(tasks[1].assignee).toBe('Elena Vance');
  });
});
