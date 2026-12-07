import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { computeWorkspaceHealthChecklist } from '../src/utils/workspaceReadiness';

describe('Workspace Health Checklist', () => {
  it('marks all onboarding steps done for populated workspaces and false for empty', () => {
    const seed = buildSeedDatabase();
    expect(computeWorkspaceHealthChecklist(seed).every((c) => c.done)).toBe(true);

    const empty = computeWorkspaceHealthChecklist({
      meetings: [],
      transcripts: [],
      notes: [],
      tasks: [],
      decisions: [],
    });
    expect(empty.every((c) => !c.done)).toBe(true);
  });
});
