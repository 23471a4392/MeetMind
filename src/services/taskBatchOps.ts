import type { ActionItem, TaskPriority } from '../types';

export function applyBulkTaskStatus(
  tasks: ActionItem[],
  taskIds: string[],
  status: ActionItem['status']
): ActionItem[] {
  const idSet = new Set(taskIds);
  const now = new Date().toISOString();
  return tasks.map((t) =>
    idSet.has(t.id)
      ? {
          ...t,
          status,
          completedAt: status === 'Completed' ? t.completedAt ?? now : undefined,
          updatedAt: now,
        }
      : t
  );
}

export function applyBulkTaskPriority(
  tasks: ActionItem[],
  taskIds: string[],
  priority: TaskPriority
): ActionItem[] {
  const idSet = new Set(taskIds);
  const now = new Date().toISOString();
  return tasks.map((t) => (idSet.has(t.id) ? { ...t, priority, updatedAt: now } : t));
}
