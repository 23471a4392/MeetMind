import type { ActionItem } from '../types';
import { addDays, toLocalDateKey } from '../utils/date';
import { sanitizeSingleLine } from '../utils/security';

export function convertSummaryLinesToTasks(
  lines: string[],
  knownParticipants: string[],
  meetingId?: string,
  defaultDueDays = 3
): Array<Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>> {
  const defaultDeadline = addDays(toLocalDateKey(), defaultDueDays);
  const fallbackAssignee = knownParticipants[0] || 'Elena Vance';

  return lines
    .map((line) => sanitizeSingleLine(line, 150))
    .filter((line) => line.length > 3)
    .map((line) => {
      const colonIdx = line.indexOf(':');
      let assignee = fallbackAssignee;
      let title = line;
      if (colonIdx > 1 && colonIdx < 35) {
        const candidateName = line.slice(0, colonIdx).trim();
        if (knownParticipants.some((p) => p.toLowerCase() === candidateName.toLowerCase())) {
          assignee = candidateName;
          title = line.slice(colonIdx + 1).trim() || line;
        }
      }
      return {
        title,
        description: 'Extracted from structured meeting notes.',
        assignee,
        priority: 'Medium' as const,
        deadline: defaultDeadline,
        status: 'Not Started' as const,
        meetingId,
      };
    });
}
