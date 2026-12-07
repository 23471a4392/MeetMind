import { isValidTime24 } from './dateValidation';

export function parseWorkingHoursToMinutes(time24: string): number {
  const [h, m] = time24.split(':').map(Number);
  return h * 60 + m;
}

export function validateWorkingHours(start: string, end: string): { valid: boolean; error?: string } {
  if (!isValidTime24(start) || !isValidTime24(end)) {
    return { valid: false, error: 'Working hours must use HH:MM 24-hour format.' };
  }
  if (parseWorkingHoursToMinutes(start) >= parseWorkingHoursToMinutes(end)) {
    return { valid: false, error: 'Work end time must be after work start time.' };
  }
  return { valid: true };
}
