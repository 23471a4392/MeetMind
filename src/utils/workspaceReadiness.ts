import type { MeetMindDatabaseState } from '../types';

export interface WorkspaceChecklistItem {
  key: string;
  label: string;
  done: boolean;
}

export function computeWorkspaceHealthChecklist(
  db: Pick<MeetMindDatabaseState, 'meetings' | 'transcripts' | 'notes' | 'tasks' | 'decisions'>
): WorkspaceChecklistItem[] {
  return [
    { key: 'meetings', label: 'Schedule your first meeting', done: db.meetings.length > 0 },
    { key: 'transcripts', label: 'Capture or import a transcript', done: db.transcripts.length > 0 },
    { key: 'notes', label: 'Generate structured meeting notes', done: db.notes.length > 0 },
    { key: 'tasks', label: 'Assign action items with deadlines', done: db.tasks.length > 0 },
    { key: 'decisions', label: 'Log key decisions', done: db.decisions.length > 0 },
  ];
}
