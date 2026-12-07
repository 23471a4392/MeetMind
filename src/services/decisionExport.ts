import type { DecisionRecord, Meeting } from '../types';
import { escapeCsvCell } from '../utils/security';

export function exportDecisionsToCsv(decisions: DecisionRecord[], meetings: Meeting[]): string {
  const meetingMap = new Map(meetings.map((m) => [m.id, m.title]));
  const headers = ['ID', 'Title', 'Owner', 'Date', 'Impact', 'Status', 'Meeting'];
  const rows = decisions.map((d) => [
    d.id,
    d.title,
    d.owner,
    d.decisionDate,
    d.impact,
    d.status,
    d.meetingId ? meetingMap.get(d.meetingId) ?? 'Unlinked' : 'Standalone',
  ]);
  return [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((r) => r.map(escapeCsvCell).join(',')),
  ].join('\n');
}
