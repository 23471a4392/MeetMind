import { describe, expect, it } from 'vitest';
import { segmentsToSrt, segmentsToVtt } from '../src/services/transcriptExport';
import { parseTranscriptFileContent } from '../src/services/transcriptParser';

describe('Transcript VTT & SRT Exporters', () => {
  it('serializes segments to valid WebVTT and SRT round-trippable cues', () => {
    const segments = [
      { id: '1', timestamp: '00:00:05', speaker: 'Elena Vance', text: 'Opening remarks.' },
      { id: '2', timestamp: '00:00:15', speaker: 'Marcus Chen', text: 'Architecture approved.' },
    ];
    const vtt = segmentsToVtt(segments);
    expect(vtt.startsWith('WEBVTT')).toBe(true);
    expect(parseTranscriptFileContent('out.vtt', vtt)).toHaveLength(2);

    const srt = segmentsToSrt(segments);
    expect(srt).toContain('00:00:05,000 --> 00:00:15,000');
    expect(parseTranscriptFileContent('out.srt', srt)).toHaveLength(2);
  });
});
