import type { TranscriptSegment } from '../types';
import { sanitizeSingleLine, sanitizeText } from '../utils/security';

function makeId(idx: number): string {
  return `seg-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

function normalizeTimestamp(raw: string): string {
  const cleaned = raw.trim().replace(',', '.');
  const match = cleaned.match(/(\d{1,2}:)?(\d{1,2}):(\d{2})/);
  if (!match) return '00:00:00';
  const h = match[1] ? match[1].replace(':', '').padStart(2, '0') : '00';
  const m = match[2].padStart(2, '0');
  const s = match[3].padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function parseVttOrSrt(content: string): TranscriptSegment[] {
  const lines = sanitizeText(content).replace(/\r\n/g, '\n').split('\n');
  const segments: TranscriptSegment[] = [];
  let currentTime = '00:00:00';
  let buffer: string[] = [];

  const flush = () => {
    const joined = buffer.join(' ').trim();
    if (!joined) {
      buffer = [];
      return;
    }
    // Check for "<v Speaker>text" or "Speaker: text"
    let speaker = 'Speaker';
    let text = joined;
    const vTag = joined.match(/^<v\s+([^>]+)>(.*)$/i);
    if (vTag) {
      speaker = sanitizeSingleLine(vTag[1], 60) || 'Speaker';
      text = vTag[2].replace(/<\/v>/gi, '').trim();
    } else {
      const colonMatch = joined.match(/^([A-Za-z][A-Za-z0-9 .’'-]{1,40}):\s+(.+)$/);
      if (colonMatch) {
        speaker = sanitizeSingleLine(colonMatch[1], 60);
        text = colonMatch[2].trim();
      }
    }
    if (text) {
      segments.push({
        id: makeId(segments.length),
        timestamp: currentTime,
        speaker,
        text,
      });
    }
    buffer = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flush();
      continue;
    }
    if (/^WEBVTT/i.test(line) || /^\d+$/.test(line) || /^NOTE\b/i.test(line)) {
      continue;
    }
    if (line.includes('-->')) {
      flush();
      const startPart = line.split('-->')[0];
      currentTime = normalizeTimestamp(startPart);
      continue;
    }
    buffer.push(line);
  }
  flush();
  return segments;
}

export function parsePlainTextTranscript(content: string): TranscriptSegment[] {
  const lines = sanitizeText(content)
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const segments: TranscriptSegment[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    // Pattern 1: [00:01:24] Elena Vance: Message
    const bracketed = line.match(/^\[?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+([^:]{1,45}):\s*(.+)$/);
    if (bracketed) {
      segments.push({
        id: makeId(i),
        timestamp: normalizeTimestamp(bracketed[1]),
        speaker: sanitizeSingleLine(bracketed[2], 60) || 'Speaker',
        text: bracketed[3].trim(),
      });
      continue;
    }

    // Pattern 2: Speaker: Message
    const speakerOnly = line.match(/^([A-Za-z][A-Za-z0-9 .’'-]{1,40}):\s+(.+)$/);
    if (speakerOnly) {
      const mins = Math.floor((i * 45) / 60);
      const secs = (i * 45) % 60;
      segments.push({
        id: makeId(i),
        timestamp: `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
        speaker: sanitizeSingleLine(speakerOnly[1], 60),
        text: speakerOnly[2].trim(),
      });
      continue;
    }

    // Pattern 3: Unlabeled text
    const mins = Math.floor((i * 45) / 60);
    const secs = (i * 45) % 60;
    segments.push({
      id: makeId(i),
      timestamp: `00:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
      speaker: 'Participant',
      text: line,
    });
  }
  return segments;
}

export function parseTranscriptFileContent(filename: string, content: string): TranscriptSegment[] {
  const lower = filename.toLowerCase();
  const safeContent = sanitizeText(content, 200000);

  if (lower.endsWith('.json')) {
    try {
      const parsed = JSON.parse(safeContent) as unknown;
      if (Array.isArray(parsed)) {
        return parsed
          .slice(0, 5000)
          .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === 'object'))
          .map((item, idx) => ({
            id: makeId(idx),
            timestamp: normalizeTimestamp(String(item.timestamp ?? '00:00:00')),
            speaker: sanitizeSingleLine(String(item.speaker ?? 'Speaker'), 60) || 'Speaker',
            text: sanitizeText(String(item.text ?? ''), 2000).trim(),
          }))
          .filter((seg) => seg.text.length > 0);
      }
    } catch {
      return parsePlainTextTranscript(safeContent);
    }
  }

  if (lower.endsWith('.vtt') || lower.endsWith('.srt') || safeContent.includes('-->')) {
    const cues = parseVttOrSrt(safeContent);
    if (cues.length > 0) return cues;
  }

  return parsePlainTextTranscript(safeContent);
}

export function segmentsToRawText(segments: TranscriptSegment[]): string {
  return segments
    .map((s) => `[${s.timestamp}] ${s.speaker}: ${s.text}`)
    .join('\n');
}

export function renameSpeakerInSegments(
  segments: TranscriptSegment[],
  fromSpeaker: string,
  toSpeaker: string
): TranscriptSegment[] {
  const target = sanitizeSingleLine(toSpeaker, 60);
  if (!target) return segments;
  return segments.map((s) => (s.speaker === fromSpeaker ? { ...s, speaker: target } : s));
}
