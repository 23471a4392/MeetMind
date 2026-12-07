import { describe, expect, it } from 'vitest';
import { buildWeekTimeSlots, getMeetingHourSpan } from '../src/utils/calendarGrid';

describe('Calendar Grid Helpers', () => {
  it('builds hourly slots and computes meeting hour spans', () => {
    const slots = buildWeekTimeSlots(9, 17);
    expect(slots[0]).toBe('09:00');
    expect(slots[slots.length - 1]).toBe('17:00');
    expect(getMeetingHourSpan('10:00', '11:30')).toBe(1.5);
  });
});
