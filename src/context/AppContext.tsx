import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_PREFERENCES } from '../data/seedData';
import { scanDeadlineNotifications } from '../services/notificationScanner';
import { dataRepository } from '../services/storage';
import type {
  ActionItem,
  AppNotification,
  DecisionRecord,
  Meeting,
  MeetingNote,
  MeetMindDatabaseState,
  NotificationType,
  TranscriptRecord,
  UserPreferences,
  UserProfile,
} from '../types';
import { toLocalDateKey } from '../utils/date';
import {
  demoHashPassword,
  isValidEmail,
  sanitizeSingleLine,
  sanitizeText,
  validateWorkspaceBackupJson,
} from '../utils/security';

export interface ToastMessage {
  id: string;
  type: 'info' | 'success' | 'error';
  message: string;
}

interface AppContextValue {
  ready: boolean;
  db: MeetMindDatabaseState;
  currentUser: UserProfile | null;
  preferences: UserPreferences;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notifyToast: (message: string, type?: ToastMessage['type']) => void;
  // Auth
  login: (email: string, password: string) => { ok: boolean; error?: string };
  loginDemo: () => void;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: string;
    department: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;
  resetPasswordDemo: (email: string, newPassword: string) => { ok: boolean; error?: string };
  changePassword: (currentPassword: string, newPassword: string) => { ok: boolean; error?: string };
  updateProfile: (patch: Partial<Pick<UserProfile, 'name' | 'role' | 'department'>>) => void;
  // Preferences
  updatePreferences: (patch: Partial<UserPreferences>) => void;
  toggleTheme: () => void;
  // Meetings
  createMeeting: (input: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'>) => Meeting;
  updateMeeting: (id: string, patch: Partial<Meeting>) => void;
  deleteMeeting: (id: string) => void;
  duplicateMeeting: (id: string) => Meeting | null;
  archiveMeeting: (id: string) => void;
  // Transcripts
  saveTranscript: (input: Omit<TranscriptRecord, 'createdAt' | 'updatedAt'>) => TranscriptRecord;
  deleteTranscript: (id: string) => void;
  // Notes
  saveNote: (input: Omit<MeetingNote, 'createdAt' | 'updatedAt'>) => MeetingNote;
  deleteNote: (id: string) => void;
  // Tasks
  createTask: (input: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>) => ActionItem;
  updateTask: (id: string, patch: Partial<ActionItem>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  // Decisions
  createDecision: (input: Omit<DecisionRecord, 'id' | 'createdAt' | 'updatedAt' | 'history'>) => DecisionRecord;
  updateDecision: (id: string, patch: Partial<DecisionRecord>, historyNote?: string) => void;
  deleteDecision: (id: string) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
  clearAllNotifications: () => void;
  // Search & Data
  recordSearchQuery: (query: string) => void;
  clearSearchHistory: () => void;
  importWorkspaceData: (rawJson: string) => { ok: boolean; error?: string };
  resetDemoData: () => Promise<void>;
}

const EMPTY_DB: MeetMindDatabaseState = {
  meetings: [],
  transcripts: [],
  notes: [],
  tasks: [],
  decisions: [],
  participants: [],
  notifications: [],
  searchHistory: [],
};

const AppContext = createContext<AppContextValue | null>(null);

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [db, setDb] = useState<MeetMindDatabaseState>(EMPTY_DB);
  const [preferences, setPreferences] = useState<UserPreferences>(() => dataRepository.loadPreferences());
  const [users, setUsers] = useState<UserProfile[]>(() => dataRepository.listUsers());
  const [sessionUserId, setSessionUserId] = useState<string | null>(() =>
    dataRepository.getCurrentSessionUserId()
  );
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const dbRef = useRef<MeetMindDatabaseState>(EMPTY_DB);
  const toastTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    return () => {
      toastTimersRef.current.forEach((timerId) => clearTimeout(timerId));
      toastTimersRef.current = [];
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', preferences.theme);
    dataRepository.savePreferences(preferences);
  }, [preferences]);

  useEffect(() => {
    let active = true;
    dataRepository.loadWorkspaceState().then((loaded) => {
      if (!active) return;
      const scanned = scanDeadlineNotifications(
        loaded.tasks,
        loaded.notifications,
        toLocalDateKey(),
        preferences.notifications.overdueAlerts
      );
      const hydrated =
        scanned.length > 0
          ? { ...loaded, notifications: [...scanned, ...loaded.notifications] }
          : loaded;
      dbRef.current = hydrated;
      setDb(hydrated);
      if (scanned.length > 0) {
        void dataRepository.saveWorkspaceState(hydrated);
      }
      setReady(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notifyToast = useCallback((message: string, type: ToastMessage['type'] = 'info') => {
    const id = makeId('toast');
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    const timerId = setTimeout(() => {
      toastTimersRef.current = toastTimersRef.current.filter((t) => t !== timerId);
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
    toastTimersRef.current.push(timerId);
  }, []);

  const commitDb = useCallback((updater: (prev: MeetMindDatabaseState) => MeetMindDatabaseState) => {
    const next = updater(dbRef.current);
    dbRef.current = next;
    setDb(next);
    void dataRepository.saveWorkspaceState(next);
    return next;
  }, []);

  const createAppNotification = useCallback(
    (
      type: NotificationType,
      title: string,
      message: string,
      relatedPath?: string
    ): AppNotification | null => {
      const nPrefs = preferences.notifications;
      if (type === 'meeting_upcoming' && !nPrefs.upcomingMeetings) return null;
      if (type === 'task_assigned' && !nPrefs.taskAssignments) return null;
      if ((type === 'task_overdue' || type === 'deadline_approaching') && !nPrefs.overdueAlerts)
        return null;
      if (type === 'notes_updated' && !nPrefs.notesUpdates) return null;

      return {
        id: makeId('notif'),
        type,
        title,
        message,
        relatedPath,
        read: false,
        createdAt: new Date().toISOString(),
      };
    },
    [preferences.notifications]
  );

  const currentUser = useMemo(
    () => users.find((u) => u.id === sessionUserId) ?? null,
    [users, sessionUserId]
  );

  const login = useCallback(
    (email: string, password: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: 'Please enter a valid email address.' };
      }
      const match = users.find((u) => u.email.toLowerCase() === cleanEmail);
      if (!match || match.passwordHash !== demoHashPassword(password)) {
        return { ok: false, error: 'Invalid email or password for local demo account.' };
      }
      setSessionUserId(match.id);
      dataRepository.setCurrentSessionUserId(match.id);
      notifyToast(`Signed in as ${match.name}`, 'success');
      return { ok: true };
    },
    [users, notifyToast]
  );

  const loginDemo = useCallback(() => {
    const allUsers = dataRepository.listUsers();
    setUsers(allUsers);
    const demo = allUsers[0];
    if (demo) {
      setSessionUserId(demo.id);
      dataRepository.setCurrentSessionUserId(demo.id);
      notifyToast(`Signed in to demo workspace as ${demo.name}`, 'success');
    }
  }, [notifyToast]);

  const register = useCallback(
    (payload: { name: string; email: string; password: string; role: string; department: string }) => {
      const name = sanitizeSingleLine(payload.name, 80);
      const email = payload.email.trim().toLowerCase();
      if (!name) return { ok: false, error: 'Full name is required.' };
      if (!isValidEmail(email)) return { ok: false, error: 'Valid email is required.' };
      if (payload.password.length < 6) {
        return { ok: false, error: 'Password must be at least 6 characters.' };
      }
      if (users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists locally.' };
      }
      const initials = name
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');
      const created: UserProfile = {
        id: makeId('user'),
        name,
        email,
        role: sanitizeSingleLine(payload.role, 60) || 'Team Member',
        department: sanitizeSingleLine(payload.department, 60) || 'Product',
        passwordHash: demoHashPassword(payload.password),
        createdAt: new Date().toISOString(),
        avatarInitials: initials || 'MM',
      };
      const nextUsers = [...users, created];
      setUsers(nextUsers);
      dataRepository.saveUsers(nextUsers);
      setSessionUserId(created.id);
      dataRepository.setCurrentSessionUserId(created.id);
      notifyToast(`Demo account created for ${created.name}`, 'success');
      return { ok: true };
    },
    [users, notifyToast]
  );

  const logout = useCallback(() => {
    setSessionUserId(null);
    dataRepository.setCurrentSessionUserId(null);
    notifyToast('Signed out of MeetMind', 'info');
  }, [notifyToast]);

  const resetPasswordDemo = useCallback(
    (email: string, newPassword: string) => {
      const cleanEmail = email.trim().toLowerCase();
      if (!isValidEmail(cleanEmail)) {
        return { ok: false, error: 'Enter a valid account email.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      const idx = users.findIndex((u) => u.email.toLowerCase() === cleanEmail);
      if (idx === -1) {
        return { ok: false, error: 'No local demo account found for that email.' };
      }
      const nextUsers = users.map((u, i) =>
        i === idx ? { ...u, passwordHash: demoHashPassword(newPassword) } : u
      );
      setUsers(nextUsers);
      dataRepository.saveUsers(nextUsers);
      notifyToast('Demo password updated locally. You can now log in.', 'success');
      return { ok: true };
    },
    [users, notifyToast]
  );

  const changePassword = useCallback(
    (currentPassword: string, newPassword: string) => {
      if (!currentUser) {
        return { ok: false, error: 'You must be signed in to change your password.' };
      }
      if (currentUser.passwordHash !== demoHashPassword(currentPassword)) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      if (newPassword.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' };
      }
      if (currentPassword === newPassword) {
        return { ok: false, error: 'New password must differ from current password.' };
      }
      const nextUsers = users.map((u) =>
        u.id === currentUser.id ? { ...u, passwordHash: demoHashPassword(newPassword) } : u
      );
      setUsers(nextUsers);
      dataRepository.saveUsers(nextUsers);
      notifyToast('Password updated for this local demo account', 'success');
      return { ok: true };
    },
    [currentUser, users, notifyToast]
  );

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, 'name' | 'role' | 'department'>>) => {
      if (!currentUser) return;
      const nextName = patch.name !== undefined ? sanitizeSingleLine(patch.name, 80) : currentUser.name;
      const initials = nextName
        .split(/\s+/)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('');
      const nextUsers = users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              name: nextName || u.name,
              role: patch.role !== undefined ? sanitizeSingleLine(patch.role, 60) : u.role,
              department:
                patch.department !== undefined
                  ? sanitizeSingleLine(patch.department, 60)
                  : u.department,
              avatarInitials: initials || u.avatarInitials,
            }
          : u
      );
      setUsers(nextUsers);
      dataRepository.saveUsers(nextUsers);
      notifyToast('Profile updated', 'success');
    },
    [currentUser, users, notifyToast]
  );

  const updatePreferences = useCallback((patch: Partial<UserPreferences>) => {
    setPreferences((prev) => ({
      ...prev,
      ...patch,
      notifications: {
        ...prev.notifications,
        ...(patch.notifications ?? {}),
      },
    }));
  }, []);

  const toggleTheme = useCallback(() => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'light' ? 'dark' : 'light',
    }));
  }, []);

  const createMeeting = useCallback(
    (input: Omit<Meeting, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Meeting = {
        ...input,
        id: makeId('mtg'),
        title: sanitizeSingleLine(input.title, 150),
        description: sanitizeText(input.description, 3000),
        organizer: sanitizeSingleLine(input.organizer, 80) || currentUser?.name || 'Elena Vance',
        createdAt: now,
        updatedAt: now,
      };
      const notif = createAppNotification(
        'meeting_upcoming',
        'Meeting scheduled',
        `${created.title} on ${created.date} at ${created.startTime}.`,
        `/meetings/${created.id}`
      );
      commitDb((prev) => ({
        ...prev,
        meetings: [created, ...prev.meetings],
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      }));
      notifyToast('Meeting created', 'success');
      return created;
    },
    [commitDb, createAppNotification, currentUser?.name, notifyToast]
  );

  const updateMeeting = useCallback(
    (id: string, patch: Partial<Meeting>) => {
      const now = new Date().toISOString();
      commitDb((prev) => ({
        ...prev,
        meetings: prev.meetings.map((m) =>
          m.id === id
            ? {
                ...m,
                ...patch,
                title: patch.title !== undefined ? sanitizeSingleLine(patch.title, 150) : m.title,
                description:
                  patch.description !== undefined ? sanitizeText(patch.description, 3000) : m.description,
                updatedAt: now,
              }
            : m
        ),
      }));
      notifyToast('Meeting updated', 'success');
    },
    [commitDb, notifyToast]
  );

  const deleteMeeting = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        meetings: prev.meetings.filter((m) => m.id !== id),
        tasks: prev.tasks.map((t) => (t.meetingId === id ? { ...t, meetingId: undefined } : t)),
        decisions: prev.decisions.map((d) => (d.meetingId === id ? { ...d, meetingId: undefined } : d)),
        transcripts: prev.transcripts.map((tr) =>
          tr.meetingId === id ? { ...tr, meetingId: undefined } : tr
        ),
        notes: prev.notes.map((n) => (n.meetingId === id ? { ...n, meetingId: undefined } : n)),
      }));
      notifyToast('Meeting deleted', 'info');
    },
    [commitDb, notifyToast]
  );

  const duplicateMeeting = useCallback(
    (id: string) => {
      const source = dbRef.current.meetings.find((m) => m.id === id);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy: Meeting = {
        ...source,
        id: makeId('mtg'),
        title: `${source.title} (Copy)`,
        status: 'Scheduled',
        transcriptId: undefined,
        notesId: undefined,
        createdAt: now,
        updatedAt: now,
      };
      commitDb((prev) => ({ ...prev, meetings: [copy, ...prev.meetings] }));
      notifyToast('Meeting duplicated', 'success');
      return copy;
    },
    [commitDb, notifyToast]
  );

  const archiveMeeting = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        meetings: prev.meetings.map((m) =>
          m.id === id
            ? { ...m, status: m.status === 'Archived' ? 'Scheduled' : 'Archived', updatedAt: new Date().toISOString() }
            : m
        ),
      }));
      notifyToast('Meeting archive status updated', 'info');
    },
    [commitDb, notifyToast]
  );

  const saveTranscript = useCallback(
    (input: Omit<TranscriptRecord, 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const existing = dbRef.current.transcripts.find((t) => t.id === input.id);
      const record: TranscriptRecord = {
        ...input,
        id: input.id || makeId('tr'),
        title: sanitizeSingleLine(input.title, 150) || 'Untitled Transcript',
        rawText: sanitizeText(input.rawText, 200000),
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      commitDb((prev) => {
        const exists = prev.transcripts.some((t) => t.id === record.id);
        const transcripts = exists
          ? prev.transcripts.map((t) => (t.id === record.id ? record : t))
          : [record, ...prev.transcripts];
        const meetings = record.meetingId
          ? prev.meetings.map((m) =>
              m.id === record.meetingId ? { ...m, transcriptId: record.id, updatedAt: now } : m
            )
          : prev.meetings;
        return { ...prev, transcripts, meetings };
      });
      notifyToast(record.isDraft ? 'Transcript draft saved' : 'Transcript saved', 'success');
      return record;
    },
    [commitDb, notifyToast]
  );

  const deleteTranscript = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        transcripts: prev.transcripts.filter((t) => t.id !== id),
        meetings: prev.meetings.map((m) => (m.transcriptId === id ? { ...m, transcriptId: undefined } : m)),
      }));
      notifyToast('Transcript deleted', 'info');
    },
    [commitDb, notifyToast]
  );

  const saveNote = useCallback(
    (input: Omit<MeetingNote, 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const existing = dbRef.current.notes.find((n) => n.id === input.id);
      const record: MeetingNote = {
        ...input,
        id: input.id || makeId('note'),
        meetingTitle: sanitizeSingleLine(input.meetingTitle, 150) || 'Untitled Notes',
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      const notif = createAppNotification(
        'notes_updated',
        'Meeting notes saved',
        `Structured notes saved for "${record.meetingTitle}".`,
        `/notes/${record.id}`
      );
      commitDb((prev) => {
        const exists = prev.notes.some((n) => n.id === record.id);
        const notes = exists
          ? prev.notes.map((n) => (n.id === record.id ? record : n))
          : [record, ...prev.notes];
        const meetings = record.meetingId
          ? prev.meetings.map((m) =>
              m.id === record.meetingId ? { ...m, notesId: record.id, updatedAt: now } : m
            )
          : prev.meetings;
        return {
          ...prev,
          notes,
          meetings,
          notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
        };
      });
      notifyToast('Meeting notes saved to library', 'success');
      return record;
    },
    [commitDb, createAppNotification, notifyToast]
  );

  const deleteNote = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
        meetings: prev.meetings.map((m) => (m.notesId === id ? { ...m, notesId: undefined } : m)),
      }));
      notifyToast('Note deleted', 'info');
    },
    [commitDb, notifyToast]
  );

  const createTask = useCallback(
    (input: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: ActionItem = {
        ...input,
        id: makeId('tsk'),
        title: sanitizeSingleLine(input.title, 150),
        description: sanitizeText(input.description, 2000),
        assignee: sanitizeSingleLine(input.assignee, 80) || 'Unassigned',
        createdAt: now,
        updatedAt: now,
      };
      const notif = createAppNotification(
        'task_assigned',
        'Action item assigned',
        `"${created.title}" assigned to ${created.assignee} (due ${created.deadline}).`,
        `/action-items/${created.id}`
      );
      commitDb((prev) => ({
        ...prev,
        tasks: [created, ...prev.tasks],
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      }));
      notifyToast('Action item created', 'success');
      return created;
    },
    [commitDb, createAppNotification, notifyToast]
  );

  const updateTask = useCallback(
    (id: string, patch: Partial<ActionItem>) => {
      const now = new Date().toISOString();
      commitDb((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                ...patch,
                title: patch.title !== undefined ? sanitizeSingleLine(patch.title, 150) : t.title,
                description:
                  patch.description !== undefined ? sanitizeText(patch.description, 2000) : t.description,
                completedAt:
                  patch.status === 'Completed'
                    ? t.completedAt ?? now
                    : patch.status
                      ? undefined
                      : t.completedAt,
                updatedAt: now,
              }
            : t
        ),
      }));
      notifyToast('Action item updated', 'success');
    },
    [commitDb, notifyToast]
  );

  const deleteTask = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }));
      notifyToast('Action item deleted', 'info');
    },
    [commitDb, notifyToast]
  );

  const toggleTaskComplete = useCallback(
    (id: string) => {
      const target = dbRef.current.tasks.find((t) => t.id === id);
      if (!target) return;
      const now = new Date().toISOString();
      const nextStatus: ActionItem['status'] =
        target.status === 'Completed' ? 'In Progress' : 'Completed';
      const notif =
        nextStatus === 'Completed'
          ? createAppNotification(
              'task_completed',
              'Action item completed',
              `${target.assignee} completed "${target.title}".`,
              `/action-items/${target.id}`
            )
          : null;
      commitDb((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status: nextStatus,
                completedAt: nextStatus === 'Completed' ? now : undefined,
                updatedAt: now,
              }
            : t
        ),
        notifications: notif ? [notif, ...prev.notifications] : prev.notifications,
      }));
      notifyToast(
        nextStatus === 'Completed' ? 'Action item marked completed' : 'Action item reopened',
        'success'
      );
    },
    [commitDb, createAppNotification, notifyToast]
  );

  const createDecision = useCallback(
    (input: Omit<DecisionRecord, 'id' | 'createdAt' | 'updatedAt' | 'history'>) => {
      const now = new Date().toISOString();
      const created: DecisionRecord = {
        ...input,
        id: makeId('dec'),
        title: sanitizeSingleLine(input.title, 150),
        description: sanitizeText(input.description, 2000),
        owner: sanitizeSingleLine(input.owner, 80) || 'Elena Vance',
        history: [{ date: input.decisionDate || toLocalDateKey(), note: `Decision logged (${input.status}).` }],
        createdAt: now,
        updatedAt: now,
      };
      commitDb((prev) => ({
        ...prev,
        decisions: [created, ...prev.decisions],
      }));
      notifyToast('Decision recorded', 'success');
      return created;
    },
    [commitDb, notifyToast]
  );

  const updateDecision = useCallback(
    (id: string, patch: Partial<DecisionRecord>, historyNote?: string) => {
      const now = new Date().toISOString();
      commitDb((prev) => ({
        ...prev,
        decisions: prev.decisions.map((d) => {
          if (d.id !== id) return d;
          const noteText =
            historyNote ||
            (patch.status && patch.status !== d.status
              ? `Status changed from ${d.status} to ${patch.status}.`
              : 'Decision details updated.');
          return {
            ...d,
            ...patch,
            title: patch.title !== undefined ? sanitizeSingleLine(patch.title, 150) : d.title,
            description:
              patch.description !== undefined ? sanitizeText(patch.description, 2000) : d.description,
            history: [...d.history, { date: toLocalDateKey(), note: noteText }],
            updatedAt: now,
          };
        }),
      }));
      notifyToast('Decision updated', 'success');
    },
    [commitDb, notifyToast]
  );

  const deleteDecision = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        decisions: prev.decisions.filter((d) => d.id !== id),
      }));
      notifyToast('Decision deleted', 'info');
    },
    [commitDb, notifyToast]
  );

  const markNotificationRead = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
      }));
    },
    [commitDb]
  );

  const markAllNotificationsRead = useCallback(() => {
    commitDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    notifyToast('All notifications marked read', 'info');
  }, [commitDb, notifyToast]);

  const deleteNotification = useCallback(
    (id: string) => {
      commitDb((prev) => ({
        ...prev,
        notifications: prev.notifications.filter((n) => n.id !== id),
      }));
    },
    [commitDb]
  );

  const clearAllNotifications = useCallback(() => {
    commitDb((prev) => ({ ...prev, notifications: [] }));
    notifyToast('Notifications cleared', 'info');
  }, [commitDb, notifyToast]);

  const recordSearchQuery = useCallback(
    (query: string) => {
      const clean = sanitizeSingleLine(query, 80);
      if (!clean) return;
      commitDb((prev) => ({
        ...prev,
        searchHistory: [clean, ...prev.searchHistory.filter((q) => q.toLowerCase() !== clean.toLowerCase())].slice(
          0,
          10
        ),
      }));
    },
    [commitDb]
  );

  const clearSearchHistory = useCallback(() => {
    commitDb((prev) => ({ ...prev, searchHistory: [] }));
  }, [commitDb]);

  const importWorkspaceData = useCallback(
    (rawJson: string) => {
      const check = validateWorkspaceBackupJson(rawJson);
      if (!check.ok || !check.data) {
        return { ok: false, error: check.error || 'Invalid backup schema.' };
      }
      const parsed = check.data as unknown as Partial<MeetMindDatabaseState>;
      const next: MeetMindDatabaseState = {
        meetings: (parsed.meetings ?? []).map((m) => ({
          ...m,
          title: sanitizeSingleLine(m.title, 150),
          description: sanitizeText(m.description ?? '', 3000),
        })),
        transcripts: Array.isArray(parsed.transcripts) ? parsed.transcripts : [],
        notes: Array.isArray(parsed.notes) ? parsed.notes : [],
        tasks: (parsed.tasks ?? []).map((t) => ({
          ...t,
          title: sanitizeSingleLine(t.title, 150),
          description: sanitizeText(t.description ?? '', 2000),
        })),
        decisions: (parsed.decisions ?? []).map((d) => ({
          ...d,
          title: sanitizeSingleLine(d.title, 150),
          description: sanitizeText(d.description ?? '', 2000),
        })),
        participants: Array.isArray(parsed.participants)
          ? parsed.participants
          : dbRef.current.participants,
        notifications: Array.isArray(parsed.notifications) ? parsed.notifications : [],
        searchHistory: Array.isArray(parsed.searchHistory) ? parsed.searchHistory : [],
      };
      commitDb(() => next);
      notifyToast('Workspace backup imported successfully', 'success');
      return { ok: true };
    },
    [commitDb, notifyToast]
  );

  const resetDemoData = useCallback(async () => {
    const fresh = await dataRepository.resetDemoWorkspace();
    dbRef.current = fresh;
    setDb(fresh);
    setPreferences((prev) => ({ ...DEFAULT_PREFERENCES, theme: prev.theme }));
    notifyToast('Workspace reset to realistic demo data', 'success');
  }, [notifyToast]);

  const value: AppContextValue = {
    ready,
    db,
    currentUser,
    preferences,
    toasts,
    dismissToast,
    notifyToast,
    login,
    loginDemo,
    register,
    logout,
    resetPasswordDemo,
    changePassword,
    updateProfile,
    updatePreferences,
    toggleTheme,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    duplicateMeeting,
    archiveMeeting,
    saveTranscript,
    deleteTranscript,
    saveNote,
    deleteNote,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskComplete,
    createDecision,
    updateDecision,
    deleteDecision,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
    clearAllNotifications,
    recordSearchQuery,
    clearSearchHistory,
    importWorkspaceData,
    resetDemoData,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
