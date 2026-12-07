import { isValidDateKey } from './dateValidation';
import { toLocalDateKey } from './date';

export function buildCreateMeetingRouteForDate(dateKey: string): string {
  return isValidDateKey(dateKey)
    ? `/meetings/new?date=${encodeURIComponent(dateKey)}`
    : '/meetings/new';
}

export function parsePrefillDateParam(paramValue: string | null): string {
  if (paramValue && isValidDateKey(paramValue)) return paramValue;
  return toLocalDateKey();
}
