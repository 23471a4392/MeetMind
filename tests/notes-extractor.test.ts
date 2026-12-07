import { describe, expect, it } from 'vitest';
import {
  extractActionCandidates,
  extractDecisionCandidates,
  extractRiskCandidates,
} from '../src/services/notesExtractor';

describe('Notes Candidate Extractor', () => {
  it('extracts action, decision, and risk candidates with speaker attribution', () => {
    const sample = [
      '[00:00:10] Elena: Decision: Approved v2 migration timeline.',
      '[00:00:45] Marcus: I will build the storage migration script.',
      '[00:01:20] Liam: Risk: Quota limit could affect large audio files.',
    ].join('\n');

    expect(extractDecisionCandidates(sample)).toHaveLength(1);
    expect(extractActionCandidates(sample)[0].speaker).toBe('Marcus');
    expect(extractRiskCandidates(sample)[0].speaker).toBe('Liam');
  });
});
