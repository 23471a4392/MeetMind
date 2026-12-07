import type { ActionItem } from '../types';
import { toLocalDateKey } from '../utils/date';
import { getEffectiveTaskStatus } from './analytics';

export interface TaskSummaryStats {
  total: number;
  dueToday: number;
  overdue: number;
  urgentOpen: number;
  completed: number;
  completionPercent: number;
}

export function computeTaskSummaryStats(
  tasks: ActionItem[],
  todayKey: string = toLocalDateKey()
): TaskSummaryStats {
  let dueToday = 0;
  let overdue = 0;
  let urgentOpen = 0;
  let completed = 0;

  for (const t of tasks) {
    const eff = getEffectiveTaskStatus(t, todayKey);
    if (eff === 'Completed') {
      completed += 1;
    } else {
      if (eff === 'Overdue') overdue += 1;
      if (t.deadline === todayKey) dueToday += 1;
      if (t.priority === 'Urgent') urgentOpen += 1;
    }
  }

  return {
    total: tasks.length,
    dueToday,
    overdue,
    urgentOpen,
    completed,
    completionPercent: tasks.length > 0 ? Math.round((completed / tasks.length) * 100) : 0,
  };
}
