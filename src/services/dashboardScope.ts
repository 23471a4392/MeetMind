import type { ActionItem } from '../types';

export type DashboardTaskScope = 'all' | 'mine';

export function filterTasksForOwner(
  tasks: ActionItem[],
  scope: DashboardTaskScope,
  currentUserName?: string
): ActionItem[] {
  if (scope === 'all' || !currentUserName) return tasks;
  return tasks.filter((t) => t.assignee.toLowerCase() === currentUserName.toLowerCase());
}
