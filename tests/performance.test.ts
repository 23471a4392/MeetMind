import { describe, expect, it } from 'vitest';
import {
  buildMemoizedAnalyticsDatasets,
  computeMemoizedDashboardKPIs,
} from '../src/services/analytics';
import type { ActionItem, Meeting } from '../src/types';

describe('Analytics selector memoization & benchmark (MM-96)', () => {
  it('returns memoized KPI references and processes 500 tasks quickly', () => {
    const meetings: Meeting[] = Array.from({ length: 60 }, (_, i) => ({
      id: `m-${i}`,
      title: `Sync ${i}`,
      description: 'Weekly sync',
      date: '2026-04-06',
      startTime: '09:00',
      endTime: '10:00',
      meetingType: 'Engineering Sync',
      status: i % 2 === 0 ? 'Completed' : 'Scheduled',
      organizer: 'Elena Vance',
      participants: ['Elena Vance', 'Marcus Chen'],
      agenda: ['Updates'],
      tags: ['sync'],
      createdAt: '2026-04-01T00:00:00Z',
      updatedAt: '2026-04-01T00:00:00Z',
    }));

    const tasks: ActionItem[] = Array.from({ length: 500 }, (_, i) => ({
      id: `t-${i}`,
      title: `Action ${i}`,
      description: '',
      assignee: 'Elena Vance',
      priority: 'Medium',
      deadline: i % 5 === 0 ? '2026-04-01' : '2026-04-12',
      status: i % 3 === 0 ? 'Completed' : 'In Progress',
      createdAt: '2026-04-01T00:00:00Z',
      updatedAt: '2026-04-01T00:00:00Z',
    }));

    const start = performance.now();
    const firstKpi = computeMemoizedDashboardKPIs(meetings, tasks, [], [], '2026-04-07');
    const secondKpi = computeMemoizedDashboardKPIs(meetings, tasks, [], [], '2026-04-07');
    const firstDs = buildMemoizedAnalyticsDatasets(meetings, tasks, [], '2026-04-07');
    const secondDs = buildMemoizedAnalyticsDatasets(meetings, tasks, [], '2026-04-07');
    const elapsedMs = performance.now() - start;

    expect(firstKpi).toBe(secondKpi);
    expect(firstDs).toBe(secondDs);
    expect(firstKpi.totalTasks).toBe(500);
    expect(elapsedMs).toBeLessThan(250);
  });
});
