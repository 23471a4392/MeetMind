import type { AppNotification } from '../types';

export type NotificationFilterGroup = 'all' | 'unread' | 'meetings' | 'tasks' | 'notes';

export function filterNotificationsByCategory(
  notifications: AppNotification[],
  group: NotificationFilterGroup
): AppNotification[] {
  if (group === 'all') return notifications;
  if (group === 'unread') return notifications.filter((n) => !n.read);
  if (group === 'meetings') return notifications.filter((n) => n.type === 'meeting_upcoming');
  if (group === 'notes') return notifications.filter((n) => n.type === 'notes_updated');
  return notifications.filter(
    (n) =>
      n.type === 'task_assigned' ||
      n.type === 'task_completed' ||
      n.type === 'task_overdue' ||
      n.type === 'deadline_approaching'
  );
}
