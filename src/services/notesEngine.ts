import type { NotesFormatStyle, StructuredNotesSections } from '../types';
import { sanitizeSingleLine, sanitizeText } from '../utils/security';
import { parsePlainTextTranscript } from './transcriptParser';

export interface NotesGenerationInput {
  meetingTitle: string;
  transcript: string;
  participants: string[];
  agenda: string[];
  instructions?: string;
  style: NotesFormatStyle;
  customWordTarget?: number;
}

const DECISION_KEYWORDS = /\b(decided|decision|approved|agreed|locked|confirmed|choose|chosen|adopted|finalize|finalized)\b/i;
const ACTION_KEYWORDS = /\b(will|need to|needs to|must|action|todo|follow up|prepare|schedule|build|review|implement|audit|send|create|deliver|draft)\b/i;
const RISK_KEYWORDS = /\b(risk|concern|blocker|limit|issue|quota|delay|warning|careful|vulnerable|tight|problem|challenge)\b/i;
const QUESTION_KEYWORDS = /(\?|\bquestion\b|\bunclear\b|\btbd\b|\bwhether\b|\bopen item\b)/i;

function splitSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/^\[?\d{1,2}:\d{2}(?::\d{2})?\]?\s*/, '').trim())
    .filter((s) => s.length > 10);
}

function truncateToWordBudget(text: string, maxWords: number): string {
  const words = text.trim().split(/\s+/);
  if (words.length <= maxWords) return text.trim();
  return `${words.slice(0, maxWords).join(' ')}...`;
}

function uniqueStrings(items: string[], maxItems: number): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of items) {
    const clean = item.trim();
    const key = clean.toLowerCase();
    if (clean && !seen.has(key)) {
      seen.add(key);
      result.push(clean);
      if (result.length >= maxItems) break;
    }
  }
  return result;
}

export function generateStructuredNotes(input: NotesGenerationInput): {
  sections: StructuredNotesSections;
  markdownContent: string;
} {
  const title = sanitizeSingleLine(input.meetingTitle, 140) || 'Untitled Meeting';
  const rawTranscript = sanitizeText(input.transcript, 60000);
  const participants = input.participants.map((p) => sanitizeSingleLine(p, 60)).filter(Boolean);
  const agenda = input.agenda.map((a) => sanitizeSingleLine(a, 160)).filter(Boolean);
  const instructions = sanitizeSingleLine(input.instructions ?? '', 300);

  const segments = parsePlainTextTranscript(rawTranscript);
  const sentences = splitSentences(rawTranscript);

  const maxPoints =
    input.style === 'concise'
      ? 3
      : input.style === 'detailed' || input.style === 'minutes'
        ? 6
        : input.style === 'custom'
          ? Math.max(2, Math.min(8, Math.round((input.customWordTarget ?? 250) / 55)))
          : 4;

  const decisionCandidates = sentences.filter((s) => DECISION_KEYWORDS.test(s));
  const actionCandidates = sentences.filter((s) => ACTION_KEYWORDS.test(s));
  const riskCandidates = sentences.filter((s) => RISK_KEYWORDS.test(s));
  const questionCandidates = sentences.filter((s) => QUESTION_KEYWORDS.test(s));

  const speakerNames = uniqueStrings(
    [...participants, ...segments.map((s) => s.speaker).filter((s) => s !== 'Participant' && s !== 'Speaker')],
    8
  );

  const summaryBudget =
    input.style === 'concise'
      ? 40
      : input.style === 'detailed' || input.style === 'minutes'
        ? 95
        : input.style === 'custom'
          ? Math.max(25, Math.round((input.customWordTarget ?? 250) * 0.25))
          : 55;

  const coreThemes = segments.slice(0, 3).map((s) => s.text).join(' ');
  const rawExecSummary = coreThemes
    ? `${title} convened ${speakerNames.length > 0 ? speakerNames.join(', ') : 'the team'} to review ${
        agenda.length > 0 ? agenda.slice(0, 2).join(' and ') : 'key priorities'
      }. ${coreThemes}${instructions ? ` (Focus applied: ${instructions})` : ''}`
    : `${title} structured summary prepared via local demo analysis engine${
        speakerNames.length > 0 ? ` for ${speakerNames.join(', ')}` : ''
      }.`;

  const executiveSummary = truncateToWordBudget(rawExecSummary, summaryBudget);

  const objectives = uniqueStrings(
    agenda.length > 0
      ? agenda
      : [
          `Align participants on deliverables for ${title}.`,
          'Identify key decisions, owners, and near-term execution risks.',
        ],
    maxPoints
  );

  const discussionPoints = uniqueStrings(
    segments.length > 0
      ? segments.map((s) => `${s.speaker}: ${s.text}`)
      : sentences.length > 0
        ? sentences
        : ['No transcript lines provided; review meeting agenda items with attendees.'],
    maxPoints
  );

  const keyDecisions = uniqueStrings(
    decisionCandidates.length > 0
      ? decisionCandidates
      : ['No explicit decision phrasing detected in transcript — verify formal approvals with the organizer.'],
    maxPoints
  );

  const actionItemsSummary = uniqueStrings(
    actionCandidates.length > 0
      ? actionCandidates
      : speakerNames.slice(0, 2).map((name) => `${name}: Follow up on open items from ${title}.`),
    maxPoints
  );

  const risksAndConcerns = uniqueStrings(
    riskCandidates.length > 0
      ? riskCandidates
      : ['No critical risks flagged in transcript text; confirm timeline and dependency buffers.'],
    Math.min(4, maxPoints)
  );

  const unresolvedQuestions = uniqueStrings(
    questionCandidates.length > 0
      ? questionCandidates
      : ['Are any external stakeholder approvals needed before executing next steps?'],
    Math.min(4, maxPoints)
  );

  const nextSteps = uniqueStrings(
    [
      ...actionCandidates.slice(0, 2).map((a) => `Execute: ${a}`),
      `Distribute ${input.style === 'minutes' ? 'formal minutes' : 'notes'} to ${
        speakerNames.length > 0 ? speakerNames.join(', ') : 'all attendees'
      }.`,
    ],
    Math.min(4, maxPoints)
  );

  const followUpSuggestions = uniqueStrings(
    [
      `Schedule a 30-minute checkpoint on ${title} action items within 5 business days.`,
      riskCandidates.length > 0
        ? 'Hold a focused risk-mitigation review with technical and compliance leads.'
        : 'Confirm milestone readiness ahead of the next weekly review.',
    ],
    3
  );

  const sections: StructuredNotesSections = {
    executiveSummary,
    objectives,
    discussionPoints,
    keyDecisions,
    actionItemsSummary,
    risksAndConcerns,
    unresolvedQuestions,
    nextSteps,
    followUpSuggestions,
  };

  return {
    sections,
    markdownContent: formatNotesAsMarkdown(title, sections, input.style, speakerNames),
  };
}

export function regenerateSingleSection(
  sectionKey: keyof StructuredNotesSections,
  input: NotesGenerationInput
): StructuredNotesSections[keyof StructuredNotesSections] {
  const fresh = generateStructuredNotes(input).sections;
  return fresh[sectionKey];
}

export function formatNotesAsMarkdown(
  title: string,
  sections: StructuredNotesSections,
  style: NotesFormatStyle,
  participants: string[] = []
): string {
  const headerMeta = [
    `# ${title}`,
    `> Generated by MeetMind Local Demo Analysis Engine (${style.toUpperCase()} format)`,
    participants.length > 0 ? `**Participants:** ${participants.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const bulletList = (items: string[]) =>
    items.length > 0 ? items.map((item) => `- ${item}`).join('\n') : '- None recorded';

  return [
    headerMeta,
    `\n## 1. Executive Summary\n${sections.executiveSummary}`,
    `\n## 2. Meeting Objectives\n${bulletList(sections.objectives)}`,
    `\n## 3. Important Discussion Points\n${bulletList(sections.discussionPoints)}`,
    `\n## 4. Key Decisions\n${bulletList(sections.keyDecisions)}`,
    `\n## 5. Action Items\n${bulletList(sections.actionItemsSummary)}`,
    `\n## 6. Risks & Concerns\n${bulletList(sections.risksAndConcerns)}`,
    `\n## 7. Unresolved Questions\n${bulletList(sections.unresolvedQuestions)}`,
    `\n## 8. Next Steps\n${bulletList(sections.nextSteps)}`,
    `\n## 9. Follow-up Meeting Suggestions\n${bulletList(sections.followUpSuggestions)}`,
  ].join('\n');
}
