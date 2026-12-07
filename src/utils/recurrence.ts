import { addDays, parseLocalDate, toLocalDateKey } from './date';

export type RecurrenceFrequency = 'none' | 'weekly' | 'biweekly' | 'monthly';

export function generateRecurringDates(
  startDateKey: string,
  frequency: RecurrenceFrequency,
  count: number
): string[] {
  const safeCount = Math.max(1, Math.min(26, count));
  if (frequency === 'none' || safeCount === 1) return [startDateKey];

  const results: string[] = [startDateKey];
  for (let i = 1; i < safeCount; i += 1) {
    if (frequency === 'weekly') {
      results.push(addDays(startDateKey, i * 7));
    } else if (frequency === 'biweekly') {
      results.push(addDays(startDateKey, i * 14));
    } else {
      const dt = parseLocalDate(startDateKey);
      dt.setMonth(dt.getMonth() + i);
      results.push(toLocalDateKey(dt));
    }
  }
  return results;
}
