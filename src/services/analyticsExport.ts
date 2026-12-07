import type { MeetMindDatabaseState } from '../types';
import { buildAnalyticsDatasets, computeDashboardKPIs } from './analytics';
import { serializeCsv } from './exportEngine';

export function buildAnalyticsSummaryCsv(db: MeetMindDatabaseState): string {
  const kpis = computeDashboardKPIs(db.meetings, db.tasks, db.decisions, db.notes);
  const datasets = buildAnalyticsDatasets(db.meetings, db.tasks, db.decisions);
  const rows: Array<Array<string | number>> = [
    ['KPI', 'Total Meetings', kpis.totalMeetings],
    ['KPI', 'Meetings This Week', kpis.meetingsThisWeek],
    ['KPI', 'Total Action Items', kpis.totalTasks],
    ['KPI', 'Completed Tasks', kpis.completedTasks],
    ['KPI', 'Overdue Tasks', kpis.overdueTasks],
    ['KPI', 'Productivity Score (%)', kpis.productivityScore],
    ...datasets.meetingsByCategory.map((c) => ['Category', c.category, c.count]),
  ];
  return serializeCsv(['Section', 'Metric', 'Value'], rows);
}
