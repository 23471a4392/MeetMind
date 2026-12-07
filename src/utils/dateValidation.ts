export function isValidDateKey(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false;
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

export function isValidTime24(time24: string): boolean {
  if (!/^\d{2}:\d{2}$/.test(time24)) return false;
  const [h, m] = time24.split(':').map(Number);
  return h >= 0 && h <= 23 && m >= 0 && m <= 59;
}

export function compareTimes(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function validateMeetingTimeRange(
  date: string,
  startTime: string,
  endTime: string
): { valid: boolean; error?: string } {
  if (!isValidDateKey(date)) return { valid: false, error: 'Invalid calendar date.' };
  if (!isValidTime24(startTime) || !isValidTime24(endTime)) {
    return { valid: false, error: 'Start and end times must use HH:MM 24-hour format.' };
  }
  if (compareTimes(startTime, endTime) >= 0) {
    return { valid: false, error: 'End time must be strictly after start time.' };
  }
  return { valid: true };
}
