import { formatSecondsClock } from './date';

export function formatCueTimestamp(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function nextIncrementalTimestamp(lastTimestamp: string | undefined, stepSeconds = 30): string {
  if (!lastTimestamp) return '00:00:00';
  const parts = lastTimestamp.split(':').map(Number);
  if (parts.some((n) => Number.isNaN(n))) return formatSecondsClock(stepSeconds);
  const total =
    parts.length === 3
      ? parts[0] * 3600 + parts[1] * 60 + parts[2]
      : parts.length === 2
        ? parts[0] * 60 + parts[1]
        : 0;
  return formatCueTimestamp(total + stepSeconds);
}
