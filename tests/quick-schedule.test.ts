import { describe, expect, it } from 'vitest';
import {
  buildCreateMeetingRouteForDate,
  parsePrefillDateParam,
} from '../src/utils/quickSchedule';

describe('Calendar Quick-Schedule Helpers', () => {
  it('encodes valid date routes and validates date query params', () => {
    expect(buildCreateMeetingRouteForDate('2026-12-15')).toBe('/meetings/new?date=2026-12-15');
    expect(parsePrefillDateParam('2026-12-15')).toBe('2026-12-15');
    expect(parsePrefillDateParam('invalid')).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
