import { describe, expect, it } from 'vitest';
import {
  parseWorkingHoursToMinutes,
  validateWorkingHours,
} from '../src/utils/workingHours';

describe('Working Hours Validator', () => {
  it('validates working hours ordering and parses minutes', () => {
    expect(parseWorkingHoursToMinutes('09:30')).toBe(570);
    expect(validateWorkingHours('09:00', '18:00').valid).toBe(true);
    expect(validateWorkingHours('18:00', '09:00').valid).toBe(false);
  });
});
