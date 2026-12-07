import type { ActionItem, DecisionRecord, Meeting, MeetingNote } from '../types';
import { getEffectiveTaskStatus } from './analytics';

export function buildMeetingMarkdownReport(
  meeting: Meeting,
  note: MeetingNote | undefined,
  tasks: ActionItem[],
  decisions: DecisionRecord[]
): string {
  const lines = [
    `# ${meeting.title}`,
    `- **Date:** ${meeting.date} (${meeting.startTime}–${meeting.endTime})`,
    `- **Type:** ${meeting.meetingType} | **Status:** ${meeting.status}`,
    `- **Organizer:** ${meeting.organizer}`,
    `- **Participants:** ${meeting.participants.join(', ') || 'None'}`,
    '',
    '## Summary',
    note?.sections.executiveSummary || meeting.description || 'No summary available.',
    '',
    '## Decisions',
    ...(decisions.length > 0
      ? decisions.map((d) => `- **[${d.status}]** ${d.title} *(Owner: ${d.owner}, Impact: ${d.impact})*`)
      : ['- None recorded']),
    '',
    '## Action Items',
    ...(tasks.length > 0
      ? tasks.map(
          (t) =>
            `- **[${getEffectiveTaskStatus(t)}]** ${t.title} — ${t.assignee} (Due: ${t.deadline}, Priority: ${t.priority})`
        )
      : ['- None recorded']),
  ];
  return lines.join('\n');
}

export function buildTasksMarkdownReport(tasks: ActionItem[]): string {
  return [
    '# MeetMind Action Items Export',
    '',
    '| Task | Assignee | Priority | Status | Deadline |',
    '| :--- | :--- | :--- | :--- | :--- |',
    ...tasks.map(
      (t) =>
        `| ${t.title.replace(/\|/g, '\\|')} | ${t.assignee} | ${t.priority} | ${getEffectiveTaskStatus(t)} | ${t.deadline} |`
    ),
  ].join('\n');
}
