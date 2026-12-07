import { describe, expect, it } from 'vitest';
import { mergeAdjacentSegments, splitSegmentAt } from '../src/services/transcriptOps';

describe('Transcript Segment Operations', () => {
  it('merges adjacent segments and splits a segment at character offset', () => {
    const initial = [
      { id: '1', timestamp: '00:00:01', speaker: 'Elena', text: 'First part.' },
      { id: '2', timestamp: '00:00:05', speaker: 'Elena', text: 'Second part.' },
    ];
    const merged = mergeAdjacentSegments(initial, 0);
    expect(merged).toHaveLength(1);
    expect(merged[0].text).toBe('First part. Second part.');

    const split = splitSegmentAt(merged, 0, 11);
    expect(split).toHaveLength(2);
    expect(split[0].text).toBe('First part.');
    expect(split[1].text).toBe('Second part.');
  });
});
