import type { Meeting, UserPreferences } from '../types';

export function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function toLocalDateKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function addDays(dateKey: string, deltaDays: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  dt.setDate(dt.getDate() + deltaDays);
  return toLocalDateKey(dt);
}

export function parseLocalDate(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y || 2026, (m || 1) - 1, d || 1);
}

export function formatDate(dateKey: string, format: UserPreferences['dateFormat'] = 'YYYY-MM-DD'): string {
  if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return dateKey || '';
  const [y, m, d] = dateKey.split('-');
  if (format === 'MM/DD/YYYY') return `${m}/${d}/${y}`;
  if (format === 'DD/MM/YYYY') return `${d}/${m}/${y}`;
  return dateKey;
}

export function formatTime(time24: string, format: UserPreferences['timeFormat'] = '12h'): string {
  if (!time24 || !/^\d{2}:\d{2}$/.test(time24)) return time24 || '';
  if (format === '24h') return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

export function calculateDurationMinutes(startTime: string, endTime: string): number {
  const [sh, sm] = startTime.split(':').map(Number);
  const [eh, em] = endTime.split(':').map(Number);
  if (Number.isNaN(sh) || Number.isNaN(sm) || Number.isNaN(eh) || Number.isNaN(em)) return 0;
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : 0;
}

export function formatDurationMinutes(minutes: number): string {
  if (minutes <= 0) return '0m';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatSecondsClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}`;
  return `${pad2(mins)}:${pad2(secs)}`;
}

export function getWeekBounds(referenceDateKey: string = toLocalDateKey()): { start: string; end: string } {
  const dt = parseLocalDate(referenceDateKey);
  const day = dt.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(dt);
  monday.setDate(dt.getDate() + diffToMonday);
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  return {
    start: toLocalDateKey(monday),
    end: toLocalDateKey(sunday),
  };
}

export function isDateInRange(dateKey: string, start: string, end: string): boolean {
  return dateKey >= start && dateKey <= end;
}

export function detectMeetingConflicts(
  candidate: Pick<Meeting, 'id' | 'date' | 'startTime' | 'endTime'>,
  allMeetings: Meeting[]
): Meeting[] {
  if (!candidate.date || !candidate.startTime || !candidate.endTime) return [];
  return allMeetings.filter((m) => {
    if (m.id === candidate.id) return false;
    if (m.status === 'Cancelled' || m.status === 'Archived') return false;
    if (m.date !== candidate.date) return false;
    return candidate.startTime < m.endTime && candidate.endTime > m.startTime;
  });
}

function minutesToTime24(totalMinutes: number): string {
  return `${pad2(Math.floor(totalMinutes / 60))}:${pad2(totalMinutes % 60)}`;
}

export function suggestNextAvailableSlot(
  date: string,
  durationMinutes: number,
  allMeetings: Meeting[],
  excludeId?: string,
  workStartMinutes = 9 * 60,
  workEndMinutes = 18 * 60
): { startTime: string; endTime: string } | null {
  if (!date || durationMinutes <= 0) return null;
  for (let startMin = workStartMinutes; startMin + durationMinutes <= workEndMinutes; startMin += 15) {
    const startTime = minutesToTime24(startMin);
    const endTime = minutesToTime24(startMin + durationMinutes);
    const conflicts = detectMeetingConflicts(
      { id: excludeId ?? 'slot-probe', date, startTime, endTime },
      allMeetings
    );
    if (conflicts.length === 0) {
      return { startTime, endTime };
    }
  }
  return null;
}

export function formatRelativeTimestamp(iso: string): string {
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return iso;
  const diffMs = Date.now() - ts;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return toLocalDateKey(new Date(ts));
}
