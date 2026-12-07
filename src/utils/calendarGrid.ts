import { pad2 } from './date';

export function buildWeekTimeSlots(startHour = 8, endHour = 19): string[] {
  const slots: string[] = [];
  for (let h = startHour; h <= endHour; h += 1) {
    slots.push(`${pad2(h)}:00`);
  }
  return slots;
}

export function getMeetingHourSpan(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(eh)) return 1;
  return Math.max(0.5, (eh * 60 + (em || 0) - (sh * 60 + (sm || 0))) / 60);
}
