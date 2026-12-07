import { describe, expect, it } from 'vitest';
import {
  isValidDateKey,
  isValidTime24,
  validateMeetingTimeRange,
} from '../src/utils/dateValidation';

describe('Date & Time Validation Utilities', () => {
  it('rejects impossible calendar dates and out-of-range times', () => {
    expect(isValidDateKey('2026-02-28')).toBe(true);
    expect(isValidDateKey('2026-02-30')).toBe(false);
    expect(isValidTime24('14:30')).toBe(true);
    expect(isValidTime24('25:00')).toBe(false);
  });

  it('validates meeting start/end ordering', () => {
    expect(validateMeetingTimeRange('2026-12-07', '10:00', '10:45').valid).toBe(true);
    expect(validateMeetingTimeRange('2026-12-07', '11:00', '10:00').valid).toBe(false);
  });
});
