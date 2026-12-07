import type { TranscriptSegment } from '../types';

export interface SpeakerTalkStat {
  speaker: string;
  segments: number;
  words: number;
  sharePercent: number;
}

export function computeSpeakerTalkTimeStats(segments: TranscriptSegment[]): SpeakerTalkStat[] {
  const counts = new Map<string, { segments: number; words: number }>();
  let totalWords = 0;

  for (const seg of segments) {
    const words = seg.text.trim() ? seg.text.trim().split(/\s+/).length : 0;
    totalWords += words;
    const prev = counts.get(seg.speaker) ?? { segments: 0, words: 0 };
    counts.set(seg.speaker, { segments: prev.segments + 1, words: prev.words + words });
  }

  return Array.from(counts.entries())
    .map(([speaker, data]) => ({
      speaker,
      segments: data.segments,
      words: data.words,
      sharePercent: totalWords > 0 ? Math.round((data.words / totalWords) * 100) : 0,
    }))
    .sort((a, b) => b.words - a.words);
}

export function estimateTranscriptDurationSeconds(segments: TranscriptSegment[]): number {
  if (segments.length === 0) return 0;
  const totalWords = segments.reduce(
    (sum, s) => sum + (s.text.trim() ? s.text.trim().split(/\s+/).length : 0),
    0
  );
  // Estimate at ~140 spoken words per minute
  return Math.max(10, Math.round((totalWords / 140) * 60));
}
