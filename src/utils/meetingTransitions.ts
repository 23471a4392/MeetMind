import type { MeetingStatus } from '../types';

const TRANSITIONS: Record<MeetingStatus, MeetingStatus[]> = {
  Scheduled: ['In Progress', 'Completed', 'Cancelled', 'Archived'],
  'In Progress': ['Completed', 'Cancelled', 'Archived'],
  Completed: ['Archived', 'Scheduled'],
  Cancelled: ['Scheduled', 'Archived'],
  Archived: ['Scheduled'],
};

export function getAllowedStatusTransitions(current: MeetingStatus): MeetingStatus[] {
  return TRANSITIONS[current] ?? [];
}

export function canTransitionMeetingStatus(from: MeetingStatus, to: MeetingStatus): boolean {
  if (from === to) return true;
  return getAllowedStatusTransitions(from).includes(to);
}
