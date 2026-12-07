import { describe, expect, it } from 'vitest';
import {
  EndpointNotesAnalyzer,
  LocalDemoNotesAnalyzer,
} from '../src/services/notesProvider';

describe('Pluggable NotesAnalyzer Provider', () => {
  it('runs LocalDemoNotesAnalyzer and falls back cleanly when endpoint is unset', async () => {
    const input = {
      meetingTitle: 'Architecture Sync',
      transcript: '[00:00:10] Elena: Decision: Keep local fallback reliable.',
      participants: ['Elena'],
      agenda: ['Review architecture'],
      style: 'concise' as const,
    };

    const local = await new LocalDemoNotesAnalyzer().analyze(input);
    expect(local.provider).toBe('local-demo-engine');
    expect(local.sections.executiveSummary).toContain('Architecture Sync');

    const fallback = await new EndpointNotesAnalyzer('').analyze(input);
    expect(fallback.provider).toBe('local-demo-engine');
  });
});
