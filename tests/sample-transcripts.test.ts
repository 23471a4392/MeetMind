import { describe, expect, it } from 'vitest';
import { SAMPLE_TRANSCRIPT_PRESETS } from '../src/data/sampleTranscripts';
import { parsePlainTextTranscript } from '../src/services/transcriptParser';

describe('Sample Transcript Library', () => {
  it('parses every preset into valid multi-speaker transcript segments', () => {
    expect(SAMPLE_TRANSCRIPT_PRESETS.length).toBeGreaterThanOrEqual(4);
    for (const preset of SAMPLE_TRANSCRIPT_PRESETS) {
      const segments = parsePlainTextTranscript(preset.rawText);
      expect(segments.length).toBeGreaterThanOrEqual(2);
    }
  });
});
