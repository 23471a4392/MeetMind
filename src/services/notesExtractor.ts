import { parsePlainTextTranscript } from './transcriptParser';

export interface ExtractedCandidate {
  speaker: string;
  timestamp: string;
  text: string;
}

const ACTION_RE = /\b(will|must|need to|needs to|action|follow up|prepare|build|deliver|review|audit|send)\b/i;
const DECISION_RE = /\b(decided|decision|approved|agreed|locked|confirmed|adopted|finalized)\b/i;
const RISK_RE = /\b(risk|concern|blocker|limit|issue|quota|delay|warning|vulnerable)\b/i;

function extractByPattern(transcript: string, regex: RegExp): ExtractedCandidate[] {
  const segments = parsePlainTextTranscript(transcript);
  return segments
    .filter((seg) => regex.test(seg.text))
    .map((seg) => ({
      speaker: seg.speaker,
      timestamp: seg.timestamp,
      text: seg.text,
    }));
}

export function extractActionCandidates(transcript: string): ExtractedCandidate[] {
  return extractByPattern(transcript, ACTION_RE);
}

export function extractDecisionCandidates(transcript: string): ExtractedCandidate[] {
  return extractByPattern(transcript, DECISION_RE);
}

export function extractRiskCandidates(transcript: string): ExtractedCandidate[] {
  return extractByPattern(transcript, RISK_RE);
}
