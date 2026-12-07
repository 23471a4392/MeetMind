import type { ActionItem, DecisionRecord, Meeting, MeetingNote, MeetMindDatabaseState } from '../types';
import { toLocalDateKey } from '../utils/date';

export function getTasksByMeeting(db: Pick<MeetMindDatabaseState, 'tasks'>, meetingId: string): ActionItem[] {
  return db.tasks.filter((t) => t.meetingId === meetingId);
}

export function getDecisionsByMeeting(
  db: Pick<MeetMindDatabaseState, 'decisions'>,
  meetingId: string
): DecisionRecord[] {
  return db.decisions.filter((d) => d.meetingId === meetingId);
}

export function getNoteByMeeting(
  db: Pick<MeetMindDatabaseState, 'notes'>,
  meetingId: string
): MeetingNote | undefined {
  return db.notes.find((n) => n.meetingId === meetingId);
}

export function getUpcomingMeetings(
  db: Pick<MeetMindDatabaseState, 'meetings'>,
  fromDate: string = toLocalDateKey()
): Meeting[] {
  return db.meetings
    .filter((m) => m.status === 'Scheduled' && m.date >= fromDate)
    .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
}
