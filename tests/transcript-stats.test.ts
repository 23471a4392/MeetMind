import { describe, expect, it } from 'vitest';
import {
  computeSpeakerTalkTimeStats,
  estimateTranscriptDurationSeconds,
} from '../src/services/transcriptStats';

describe('Transcript Speaker Word Statistics', () => {
  it('calculates speaker word counts, percentage shares, and duration estimate', () => {
    const stats = computeSpeakerTalkTimeStats([
      { id: '1', timestamp: '00:00:00', speaker: 'Elena', text: 'One two three four' },
      { id: '2', timestamp: '00:00:05', speaker: 'Marcus', text: 'Five six' },
    ]);
    expect(stats[0].speaker).toBe('Elena');
    expect(stats[0].words).toBe(4);
    expect(stats[0].sharePercent).toBe(67);
    expect(estimateTranscriptDurationSeconds([{ id: '1', timestamp: '00:00:00', speaker: 'A', text: 'hi' }])).toBeGreaterThanOrEqual(10);
  });
});
