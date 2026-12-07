import type { StructuredNotesSections } from '../types';
import { generateStructuredNotes, type NotesGenerationInput } from './notesEngine';

export interface NotesAnalyzerResult {
  provider: 'local-demo-engine' | 'external-configured';
  sections: StructuredNotesSections;
  markdownContent: string;
}

export interface NotesAnalyzer {
  analyze(input: NotesGenerationInput): Promise<NotesAnalyzerResult>;
}

export class LocalDemoNotesAnalyzer implements NotesAnalyzer {
  async analyze(input: NotesGenerationInput): Promise<NotesAnalyzerResult> {
    const { sections, markdownContent } = generateStructuredNotes(input);
    return {
      provider: 'local-demo-engine',
      sections,
      markdownContent,
    };
  }
}

export class EndpointNotesAnalyzer implements NotesAnalyzer {
  private readonly endpointUrl: string;
  private readonly fallback = new LocalDemoNotesAnalyzer();

  constructor(endpointUrl: string) {
    this.endpointUrl = endpointUrl.trim();
  }

  async analyze(input: NotesGenerationInput): Promise<NotesAnalyzerResult> {
    if (!this.endpointUrl) return this.fallback.analyze(input);
    try {
      const res = await fetch(this.endpointUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) return this.fallback.analyze(input);
      const data = (await res.json()) as Partial<NotesAnalyzerResult>;
      if (!data.sections || !data.markdownContent) return this.fallback.analyze(input);
      return {
        provider: 'external-configured',
        sections: data.sections,
        markdownContent: data.markdownContent,
      };
    } catch {
      return this.fallback.analyze(input);
    }
  }
}
