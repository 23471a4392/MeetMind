export type ThemeMode = 'light' | 'dark';

export type MeetingType =
  | 'Product Review'
  | 'Engineering Sync'
  | 'Client Call'
  | 'Sprint Planning'
  | 'Executive Briefing'
  | 'Design Critique'
  | '1:1 Check-in'
  | 'Retrospective';

export type MeetingStatus = 'Scheduled' | 'In Progress' | 'Completed' | 'Cancelled' | 'Archived';
export type AttendanceStatus = 'Invited' | 'Attended' | 'Absent';

export type TaskPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export type TaskStatus =
  | 'Not Started'
  | 'In Progress'
  | 'Under Review'
  | 'Completed'
  | 'Overdue';

export type DecisionImpact = 'Low' | 'Medium' | 'High' | 'Critical';
export type DecisionStatus = 'Proposed' | 'Approved' | 'Implemented' | 'Revisited';

export type NotesFormatStyle = 'concise' | 'detailed' | 'bullet' | 'minutes' | 'custom';

export type NotificationType =
  | 'meeting_upcoming'
  | 'task_assigned'
  | 'deadline_approaching'
  | 'task_overdue'
  | 'task_completed'
  | 'notes_updated';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
  passwordHash: string; // Demo-only local hash, clearly documented as simulation
  createdAt: string;
  avatarInitials: string;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
}

export interface TranscriptSegment {
  id: string;
  timestamp: string; // e.g., "00:01:24"
  speaker: string;
  text: string;
}

export interface Meeting {
  id: string;
  title: string;
  description: string;
  date: string; // YYYY-MM-DD local date
  startTime: string; // HH:MM 24h
  endTime: string; // HH:MM 24h
  meetingType: MeetingType;
  participants: string[]; // Participant names
  attendance?: Record<string, AttendanceStatus>;
  organizer: string;
  agenda: string[];
  status: MeetingStatus;
  tags: string[];
  transcriptId?: string;
  notesId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TranscriptRecord {
  id: string;
  meetingId?: string;
  title: string;
  sourceType: 'manual' | 'recording' | 'import' | 'sample';
  segments: TranscriptSegment[];
  rawText: string;
  audioRecordingId?: string;
  isDraft: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AudioRecordingRecord {
  id: string;
  meetingId?: string;
  title: string;
  mimeType: string;
  durationSeconds: number;
  blob: Blob;
  createdAt: string;
}

export interface StructuredNotesSections {
  executiveSummary: string;
  objectives: string[];
  discussionPoints: string[];
  keyDecisions: string[];
  actionItemsSummary: string[];
  risksAndConcerns: string[];
  unresolvedQuestions: string[];
  nextSteps: string[];
  followUpSuggestions: string[];
}

export interface MeetingNote {
  id: string;
  meetingId?: string;
  meetingTitle: string;
  transcriptId?: string;
  style: NotesFormatStyle;
  customWordTarget?: number;
  instructions?: string;
  sections: StructuredNotesSections;
  markdownContent: string;
  generatedBy: 'local-demo-engine' | 'manual';
  createdAt: string;
  updatedAt: string;
}

export interface ActionItem {
  id: string;
  title: string;
  description: string;
  assignee: string;
  priority: TaskPriority;
  deadline: string; // YYYY-MM-DD
  status: Exclude<TaskStatus, 'Overdue'>; // Stored base status; Overdue is derived if deadline < today and status !== 'Completed'
  meetingId?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface DecisionRecord {
  id: string;
  title: string;
  description: string;
  meetingId?: string;
  owner: string;
  decisionDate: string; // YYYY-MM-DD
  impact: DecisionImpact;
  status: DecisionStatus;
  history: Array<{ date: string; note: string }>;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedPath?: string;
  read: boolean;
  createdAt: string;
}

export interface UserPreferences {
  theme: ThemeMode;
  dateFormat: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD/MM/YYYY';
  timeFormat: '12h' | '24h';
  defaultMeetingDuration: 30 | 45 | 60 | 90;
  notifications: {
    upcomingMeetings: boolean;
    taskAssignments: boolean;
    overdueAlerts: boolean;
    notesUpdates: boolean;
  };
  sidebarCollapsed: boolean;
}

export interface MeetMindDatabaseState {
  meetings: Meeting[];
  transcripts: TranscriptRecord[];
  notes: MeetingNote[];
  tasks: ActionItem[];
  decisions: DecisionRecord[];
  participants: Participant[];
  notifications: AppNotification[];
  searchHistory: string[];
}
