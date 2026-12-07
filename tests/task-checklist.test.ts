import { describe, expect, it } from 'vitest';
import {
  addChecklistItem,
  computeChecklistProgress,
  toggleChecklistItem,
} from '../src/utils/taskChecklist';

describe('Task Sub-Checklist Utilities', () => {
  it('adds, toggles, and tracks checklist completion percentage', () => {
    let items = addChecklistItem([], 'Draft spec');
    items = addChecklistItem(items, 'Run tests');
    expect(items).toHaveLength(2);

    items = toggleChecklistItem(items, items[0].id);
    const prog = computeChecklistProgress(items);
    expect(prog).toEqual({ done: 1, total: 2, percent: 50 });
  });
});
