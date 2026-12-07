import type { ActionItem, Participant } from '../types';
import { isValidEmail, sanitizeSingleLine } from '../utils/security';

export function addParticipantRecord(
  participants: Participant[],
  input: Omit<Participant, 'id'>
): { ok: boolean; error?: string; next?: Participant[] } {
  const name = sanitizeSingleLine(input.name, 80);
  const email = input.email.trim().toLowerCase();
  if (!name) return { ok: false, error: 'Participant name is required.' };
  if (!isValidEmail(email)) return { ok: false, error: 'Valid email address is required.' };
  if (participants.some((p) => p.email.toLowerCase() === email)) {
    return { ok: false, error: 'A participant with this email already exists.' };
  }
  const created: Participant = {
    id: `p-${Date.now()}`,
    name,
    email,
    role: sanitizeSingleLine(input.role, 60) || 'Contributor',
    department: sanitizeSingleLine(input.department, 60) || 'Product',
  };
  return { ok: true, next: [...participants, created] };
}

export function removeParticipantRecord(
  participants: Participant[],
  tasks: ActionItem[],
  id: string
): { ok: boolean; error?: string; next?: Participant[] } {
  const target = participants.find((p) => p.id === id);
  if (!target) return { ok: false, error: 'Participant not found.' };
  const hasOpenTasks = tasks.some((t) => t.assignee === target.name && t.status !== 'Completed');
  if (hasOpenTasks) {
    return {
      ok: false,
      error: `Reassign open tasks for ${target.name} before removing them.`,
    };
  }
  return { ok: true, next: participants.filter((p) => p.id !== id) };
}
