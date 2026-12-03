import type { ActionItem, AppNotification } from '../types';
import { addDays, toLocalDateKey } from '../utils/date';
import { getEffectiveTaskStatus } from './analytics';

export function scanDeadlineNotifications(
  tasks: ActionItem[],
  existingNotifications: AppNotification[],
  todayKey: string = toLocalDateKey(),
  overdueAlertsEnabled = true
): AppNotification[] {
  if (!overdueAlertsEnabled) return [];
  const tomorrowKey = addDays(todayKey, 1);
  const created: AppNotification[] = [];

  for (const task of tasks) {
    const eff = getEffectiveTaskStatus(task, todayKey);
    if (eff === 'Completed') continue;

    const taskPath = `/action-items/${task.id}`;
    if (eff === 'Overdue') {
      const alreadyNotifiedToday = existingNotifications.some(
        (n) =>
          n.type === 'task_overdue' &&
          n.relatedPath === taskPath &&
          n.createdAt.slice(0, 10) === todayKey
      );
      if (!alreadyNotifiedToday) {
        created.push({
          id: `notif-overdue-${task.id}-${todayKey}`,
          type: 'task_overdue',
          title: 'Overdue action item',
          message: `"${task.title}" (${task.assignee}) was due on ${task.deadline}.`,
          relatedPath: taskPath,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    } else if (task.deadline === todayKey || task.deadline === tomorrowKey) {
      const alreadyNotifiedToday = existingNotifications.some(
        (n) =>
          n.type === 'deadline_approaching' &&
          n.relatedPath === taskPath &&
          n.createdAt.slice(0, 10) === todayKey
      );
      if (!alreadyNotifiedToday) {
        created.push({
          id: `notif-due-${task.id}-${todayKey}`,
          type: 'deadline_approaching',
          title: task.deadline === todayKey ? 'Action item due today' : 'Deadline approaching tomorrow',
          message: `"${task.title}" assigned to ${task.assignee} is due ${task.deadline}.`,
          relatedPath: taskPath,
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  return created.slice(0, 6);
}
