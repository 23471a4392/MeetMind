import type { Meeting, MeetingStatus } from '../types';

export function applyBulkMeetingStatus(
  meetings: Meeting[],
  targetIds: string[],
  status: MeetingStatus
): Meeting[] {
  const idSet = new Set(targetIds);
  const now = new Date().toISOString();
  return meetings.map((m) => (idSet.has(m.id) ? { ...m, status, updatedAt: now } : m));
}

export function applyBulkMeetingDelete(meetings: Meeting[], targetIds: string[]): Meeting[] {
  const idSet = new Set(targetIds);
  return meetings.filter((m) => !idSet.has(m.id));
}
