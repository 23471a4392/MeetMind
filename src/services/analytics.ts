import type {
  ActionItem,
  DecisionRecord,
  Meeting,
  MeetingNote,
  TaskPriority,
  TaskStatus,
} from '../types';
import {
  addDays,
  calculateDurationMinutes,
  getWeekBounds,
  isDateInRange,
  toLocalDateKey,
} from '../utils/date';

export function getEffectiveTaskStatus(
  task: Pick<ActionItem, 'status' | 'deadline'>,
  todayKey: string = toLocalDateKey()
): TaskStatus {
  if (task.status === 'Completed') return 'Completed';
  if (task.deadline && task.deadline < todayKey) return 'Overdue';
  return task.status;
}

export interface DashboardKPIs {
  totalMeetings: number;
  meetingsThisWeek: number;
  totalTasks: number;
  pendingTasks: number;
  completedTasks: number;
  overdueTasks: number;
  averageDurationMinutes: number;
  productivityScore: number;
}

export function computeDashboardKPIs(
  meetings: Meeting[],
  tasks: ActionItem[],
  decisions: DecisionRecord[],
  notes: MeetingNote[],
  todayKey: string = toLocalDateKey()
): DashboardKPIs {
  const activeMeetings = meetings.filter((m) => m.status !== 'Archived');
  const { start, end } = getWeekBounds(todayKey);

  const meetingsThisWeek = activeMeetings.filter(
    (m) => m.status !== 'Cancelled' && isDateInRange(m.date, start, end)
  ).length;

  const durations = activeMeetings
    .map((m) => calculateDurationMinutes(m.startTime, m.endTime))
    .filter((d) => d > 0);
  const averageDurationMinutes =
    durations.length > 0 ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length) : 0;

  let completedTasks = 0;
  let overdueTasks = 0;
  let pendingTasks = 0;

  for (const t of tasks) {
    const eff = getEffectiveTaskStatus(t, todayKey);
    if (eff === 'Completed') {
      completedTasks += 1;
    } else {
      pendingTasks += 1;
      if (eff === 'Overdue') overdueTasks += 1;
    }
  }

  // Deterministic Productivity Score (0-100):
  // - 50% task completion ratio
  // - 25% on-time task ratio (non-overdue / total)
  // - 25% meeting documentation & decision coverage
  const totalTasks = tasks.length;
  const completionRatio = totalTasks > 0 ? completedTasks / totalTasks : 0.7;
  const onTimeRatio = totalTasks > 0 ? Math.max(0, totalTasks - overdueTasks) / totalTasks : 1;
  const completedMeetings = activeMeetings.filter((m) => m.status === 'Completed');
  const documentedCount = completedMeetings.filter(
    (m) =>
      Boolean(m.notesId) ||
      notes.some((n) => n.meetingId === m.id) ||
      decisions.some((d) => d.meetingId === m.id)
  ).length;
  const docCoverage = completedMeetings.length > 0 ? documentedCount / completedMeetings.length : 0.75;

  const rawScore = Math.round(completionRatio * 50 + onTimeRatio * 25 + docCoverage * 25);
  const productivityScore = activeMeetings.length === 0 && totalTasks === 0 ? 0 : Math.min(100, Math.max(0, rawScore));

  return {
    totalMeetings: activeMeetings.length,
    meetingsThisWeek,
    totalTasks,
    pendingTasks,
    completedTasks,
    overdueTasks,
    averageDurationMinutes,
    productivityScore,
  };
}

export interface AnalyticsDatasets {
  meetingsPerWeek: Array<{ week: string; meetings: number; totalMinutes: number; avgDuration: number }>;
  taskCompletionSplit: Array<{ name: string; count: number }>;
  tasksByPriority: Array<{ priority: TaskPriority; count: number; completed: number }>;
  meetingsByCategory: Array<{ category: string; count: number }>;
  participantInvolvement: Array<{ name: string; meetings: number; tasks: number }>;
  decisionDistribution: Array<{ status: string; count: number }>;
  productivityTrends: Array<{ label: string; score: number; completed: number; decisions: number }>;
}

export function buildAnalyticsDatasets(
  meetings: Meeting[],
  tasks: ActionItem[],
  decisions: DecisionRecord[],
  todayKey: string = toLocalDateKey()
): AnalyticsDatasets {
  // 1. Last 4 weeks + upcoming week buckets
  const currentWeek = getWeekBounds(todayKey);
  const weekBuckets = [-21, -14, -7, 0, 7].map((offset) => {
    const ref = addDays(currentWeek.start, offset);
    const bounds = getWeekBounds(ref);
    const label = offset === 0 ? 'This Week' : offset === 7 ? 'Next Week' : bounds.start.slice(5);
    const inBucket = meetings.filter(
      (m) => m.status !== 'Archived' && isDateInRange(m.date, bounds.start, bounds.end)
    );
    const totalMinutes = inBucket.reduce(
      (sum, m) => sum + calculateDurationMinutes(m.startTime, m.endTime),
      0
    );
    const avgDuration = inBucket.length > 0 ? Math.round(totalMinutes / inBucket.length) : 0;
    return {
      week: label,
      meetings: inBucket.length,
      totalMinutes,
      avgDuration,
      start: bounds.start,
      end: bounds.end,
    };
  });

  // 2. Task status split
  const statusMap: Record<TaskStatus, number> = {
    'Not Started': 0,
    'In Progress': 0,
    'Under Review': 0,
    Completed: 0,
    Overdue: 0,
  };
  for (const t of tasks) {
    statusMap[getEffectiveTaskStatus(t, todayKey)] += 1;
  }
  const taskCompletionSplit = (Object.keys(statusMap) as TaskStatus[]).map((name) => ({
    name,
    count: statusMap[name],
  }));

  // 3. Tasks by priority
  const priorities: TaskPriority[] = ['Low', 'Medium', 'High', 'Urgent'];
  const tasksByPriority = priorities.map((priority) => {
    const matching = tasks.filter((t) => t.priority === priority);
    return {
      priority,
      count: matching.length,
      completed: matching.filter((t) => t.status === 'Completed').length,
    };
  });

  // 4. Meetings by category
  const catCounts = new Map<string, number>();
  for (const m of meetings) {
    if (m.status === 'Archived') continue;
    catCounts.set(m.meetingType, (catCounts.get(m.meetingType) ?? 0) + 1);
  }
  const meetingsByCategory = Array.from(catCounts.entries()).map(([category, count]) => ({
    category,
    count,
  }));

  // 5. Participant involvement (top 8 by activity)
  const partMap = new Map<string, { meetings: number; tasks: number }>();
  for (const m of meetings) {
    if (m.status === 'Archived') continue;
    for (const p of m.participants) {
      const curr = partMap.get(p) ?? { meetings: 0, tasks: 0 };
      curr.meetings += 1;
      partMap.set(p, curr);
    }
  }
  for (const t of tasks) {
    if (!t.assignee) continue;
    const curr = partMap.get(t.assignee) ?? { meetings: 0, tasks: 0 };
    curr.tasks += 1;
    partMap.set(t.assignee, curr);
  }
  const participantInvolvement = Array.from(partMap.entries())
    .map(([name, val]) => ({ name, ...val }))
    .sort((a, b) => b.meetings + b.tasks - (a.meetings + a.tasks))
    .slice(0, 8);

  // 6. Decision distribution
  const decStatuses = ['Proposed', 'Approved', 'Implemented', 'Revisited'];
  const decisionDistribution = decStatuses.map((status) => ({
    status,
    count: decisions.filter((d) => d.status === status).length,
  }));

  // 7. Productivity trends per week bucket
  const productivityTrends = weekBuckets.slice(0, 4).map((b) => {
    const bucketTasks = tasks.filter((t) => isDateInRange(t.deadline, b.start, b.end));
    const bucketDone = bucketTasks.filter((t) => t.status === 'Completed').length;
    const bucketDecisions = decisions.filter((d) => isDateInRange(d.decisionDate, b.start, b.end)).length;
    const rate = bucketTasks.length > 0 ? Math.round((bucketDone / bucketTasks.length) * 100) : b.meetings > 0 ? 75 : 0;
    return {
      label: b.week,
      score: Math.min(100, Math.round(rate * 0.75 + Math.min(25, bucketDecisions * 6))),
      completed: bucketDone,
      decisions: bucketDecisions,
    };
  });

  return {
    meetingsPerWeek: weekBuckets.map(({ week, meetings: mCount, totalMinutes, avgDuration }) => ({
      week,
      meetings: mCount,
      totalMinutes,
      avgDuration,
    })),
    taskCompletionSplit,
    tasksByPriority,
    meetingsByCategory,
    participantInvolvement,
    decisionDistribution,
    productivityTrends,
  };
}

const kpiCache = new WeakMap<Meeting[], Map<string, DashboardKPIs>>();

export function computeMemoizedDashboardKPIs(
  meetings: Meeting[],
  tasks: ActionItem[],
  decisions: DecisionRecord[],
  notes: MeetingNote[],
  todayKey: string = toLocalDateKey()
): DashboardKPIs {
  const key = `${todayKey}|${tasks.length}|${decisions.length}|${notes.length}`;
  let bucket = kpiCache.get(meetings);
  if (!bucket) {
    bucket = new Map<string, DashboardKPIs>();
    kpiCache.set(meetings, bucket);
  }
  const hit = bucket.get(key);
  if (hit) return hit;

  const computed = computeDashboardKPIs(meetings, tasks, decisions, notes, todayKey);
  bucket.set(key, computed);
  return computed;
}

const datasetCache = new WeakMap<Meeting[], Map<string, AnalyticsDatasets>>();

export function buildMemoizedAnalyticsDatasets(
  meetings: Meeting[],
  tasks: ActionItem[],
  decisions: DecisionRecord[],
  todayKey: string = toLocalDateKey()
): AnalyticsDatasets {
  const key = `${todayKey}|${tasks.length}|${decisions.length}`;
  let bucket = datasetCache.get(meetings);
  if (!bucket) {
    bucket = new Map<string, AnalyticsDatasets>();
    datasetCache.set(meetings, bucket);
  }
  const hit = bucket.get(key);
  if (hit) return hit;

  const computed = buildAnalyticsDatasets(meetings, tasks, decisions, todayKey);
  bucket.set(key, computed);
  return computed;
}
