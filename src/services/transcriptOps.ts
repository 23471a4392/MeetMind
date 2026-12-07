import type { TranscriptSegment } from '../types';

export function mergeAdjacentSegments(
  segments: TranscriptSegment[],
  index: number
): TranscriptSegment[] {
  if (index < 0 || index >= segments.length - 1) return segments;
  const first = segments[index];
  const second = segments[index + 1];
  const merged: TranscriptSegment = {
    ...first,
    text: `${first.text.trim()} ${second.text.trim()}`.trim(),
  };
  return [...segments.slice(0, index), merged, ...segments.slice(index + 2)];
}

export function splitSegmentAt(
  segments: TranscriptSegment[],
  index: number,
  charOffset: number
): TranscriptSegment[] {
  const target = segments[index];
  if (!target || charOffset <= 0 || charOffset >= target.text.length) return segments;
  const leftText = target.text.slice(0, charOffset).trim();
  const rightText = target.text.slice(charOffset).trim();
  if (!leftText || !rightText) return segments;

  const left: TranscriptSegment = { ...target, text: leftText };
  const right: TranscriptSegment = {
    id: `${target.id}-split`,
    timestamp: target.timestamp,
    speaker: target.speaker,
    text: rightText,
  };
  return [...segments.slice(0, index), left, right, ...segments.slice(index + 1)];
}
