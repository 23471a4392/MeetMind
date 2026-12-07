import type { ActionItem, Meeting } from '../types';
import { addDays, toLocalDateKey } from '../utils/date';

export type AnalyticsTimeWindow = '14d' | '30d' | 'all';

export function filterMeetingsByWindow(
  meetings: Meeting[],
  window: AnalyticsTimeWindow,
  todayKey: string = toLocalDateKey()
): Meeting[] {
  if (window === 'all') return meetings;
  const days = window === '14d' ? 14 : 30;
  const start = addDays(todayKey, -days);
  return meetings.filter((m) => m.date >= start);
}

export function filterTasksByWindow(
  tasks: ActionItem[],
  window: AnalyticsTimeWindow,
  todayKey: string = toLocalDateKey()
): ActionItem[] {
  if (window === 'all') return tasks;
  const days = window === '14d' ? 14 : 30;
  const start = addDays(todayKey, -days);
  return tasks.filter((t) => t.deadline >= start);
}
