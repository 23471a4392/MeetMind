import { describe, expect, it } from 'vitest';
import { generateRecurringDates } from '../src/utils/recurrence';

describe('Recurring Meeting Date Generator', () => {
  it('generates weekly, biweekly, and monthly occurrence dates', () => {
    expect(generateRecurringDates('2026-12-07', 'weekly', 3)).toEqual([
      '2026-12-07',
      '2026-12-14',
      '2026-12-21',
    ]);
    expect(generateRecurringDates('2026-12-07', 'biweekly', 2)).toEqual([
      '2026-12-07',
      '2026-12-21',
    ]);
    expect(generateRecurringDates('2026-01-15', 'monthly', 2)).toEqual([
      '2026-01-15',
      '2026-02-15',
    ]);
  });
});
