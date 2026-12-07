import { pad2 } from './date';

export const DURATION_PRESETS = [15, 30, 45, 60, 90] as const;

export function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [h, m] = startTime.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m) || durationMinutes <= 0) return '10:45';
  const clamped = Math.min(23 * 60 + 59, h * 60 + m + durationMinutes);
  return `${pad2(Math.floor(clamped / 60))}:${pad2(clamped % 60)}`;
}
