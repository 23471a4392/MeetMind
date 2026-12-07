import type { TranscriptSegment } from '../types';

function addSecondsToTimestamp(ts: string, deltaSec: number): string {
  const parts = ts.split(':').map(Number);
  const total =
    (parts.length === 3 ? parts[0] * 3600 + parts[1] * 60 + parts[2] : parts[0] * 60 + parts[1]) +
    deltaSec;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function segmentsToVtt(segments: TranscriptSegment[]): string {
  const cues = segments.map((seg, idx) => {
    const nextTs = segments[idx + 1]?.timestamp ?? addSecondsToTimestamp(seg.timestamp, 10);
    const endTs = nextTs > seg.timestamp ? nextTs : addSecondsToTimestamp(seg.timestamp, 5);
    return `${seg.timestamp}.000 --> ${endTs}.000\n<v ${seg.speaker}>${seg.text}`;
  });
  return `WEBVTT\n\n${cues.join('\n\n')}\n`;
}

export function segmentsToSrt(segments: TranscriptSegment[]): string {
  return segments
    .map((seg, idx) => {
      const nextTs = segments[idx + 1]?.timestamp ?? addSecondsToTimestamp(seg.timestamp, 10);
      const endTs = nextTs > seg.timestamp ? nextTs : addSecondsToTimestamp(seg.timestamp, 5);
      return `${idx + 1}\n${seg.timestamp},000 --> ${endTs},000\n${seg.speaker}: ${seg.text}`;
    })
    .join('\n\n')
    .concat('\n');
}
