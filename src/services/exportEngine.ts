import { jsPDF } from 'jspdf';
import type { MeetMindDatabaseState } from '../types';
import { addDays, calculateDurationMinutes, getWeekBounds, toLocalDateKey } from '../utils/date';
import { escapeCsvCell, sanitizeFilename } from '../utils/security';
import { buildAnalyticsDatasets, computeDashboardKPIs, getEffectiveTaskStatus } from './analytics';

export type ReportKind =
  | 'meeting_minutes'
  | 'meeting_summary'
  | 'action_items'
  | 'decisions'
  | 'weekly_report'
  | 'productivity_report';

export type ExportFormat = 'pdf' | 'csv' | 'txt' | 'json';

export interface ReportPayload {
  title: string;
  filenameBase: string;
  textLines: string[];
  csvHeaders: string[];
  csvRows: Array<Array<string | number>>;
  jsonObject: unknown;
}

export function buildReportPayload(
  kind: ReportKind,
  db: MeetMindDatabaseState,
  selectedMeetingId?: string
): ReportPayload {
  const today = toLocalDateKey();
  const meetingMap = new Map(db.meetings.map((m) => [m.id, m]));
  const selectedMeeting =
    (selectedMeetingId && meetingMap.get(selectedMeetingId)) ||
    db.meetings.find((m) => m.notesId || m.status === 'Completed') ||
    db.meetings[0];

  if (kind === 'meeting_minutes' || kind === 'meeting_summary') {
    const note = selectedMeeting
      ? db.notes.find((n) => n.meetingId === selectedMeeting.id)
      : db.notes[0];
    const mtgTitle = selectedMeeting?.title ?? note?.meetingTitle ?? 'Meeting Report';
    const relatedTasks = selectedMeeting
      ? db.tasks.filter((t) => t.meetingId === selectedMeeting.id)
      : [];
    const relatedDecisions = selectedMeeting
      ? db.decisions.filter((d) => d.meetingId === selectedMeeting.id)
      : [];

    const isMinutes = kind === 'meeting_minutes';
    const textLines = [
      `MEETMIND — ${isMinutes ? 'MEETING MINUTES' : 'MEETING SUMMARY'}`,
      `Title: ${mtgTitle}`,
      `Date: ${selectedMeeting?.date ?? today} | Time: ${selectedMeeting ? `${selectedMeeting.startTime}-${selectedMeeting.endTime}` : 'N/A'}`,
      `Organizer: ${selectedMeeting?.organizer ?? 'N/A'}`,
      `Participants: ${selectedMeeting?.participants.join(', ') || 'None'}`,
      '',
      '1. Executive Summary',
      note?.sections.executiveSummary ?? selectedMeeting?.description ?? 'No summary saved yet.',
      '',
      '2. Key Decisions',
      ...(relatedDecisions.length > 0
        ? relatedDecisions.map((d) => `- [${d.status}] ${d.title} (Owner: ${d.owner}, Impact: ${d.impact})`)
        : note?.sections.keyDecisions.map((d) => `- ${d}`) ?? ['- None recorded']),
      '',
      '3. Action Items',
      ...(relatedTasks.length > 0
        ? relatedTasks.map(
            (t) =>
              `- [${getEffectiveTaskStatus(t, today)}] ${t.title} — ${t.assignee} (Due: ${t.deadline}, Priority: ${t.priority})`
          )
        : note?.sections.actionItemsSummary.map((a) => `- ${a}`) ?? ['- None recorded']),
    ];

    if (isMinutes && note) {
      textLines.push(
        '',
        '4. Discussion Points',
        ...note.sections.discussionPoints.map((p) => `- ${p}`),
        '',
        '5. Risks & Unresolved Questions',
        ...note.sections.risksAndConcerns.map((r) => `- Risk: ${r}`),
        ...note.sections.unresolvedQuestions.map((q) => `- Question: ${q}`),
        '',
        '6. Next Steps',
        ...note.sections.nextSteps.map((s) => `- ${s}`)
      );
    }

    return {
      title: `${isMinutes ? 'Meeting Minutes' : 'Meeting Summary'}: ${mtgTitle}`,
      filenameBase: sanitizeFilename(`${kind}_${mtgTitle}`),
      textLines,
      csvHeaders: ['Section', 'Item', 'Owner', 'Status_or_Deadline'],
      csvRows: [
        ['Summary', note?.sections.executiveSummary ?? selectedMeeting?.description ?? '', selectedMeeting?.organizer ?? '', selectedMeeting?.date ?? today],
        ...relatedDecisions.map((d) => ['Decision', d.title, d.owner, d.status]),
        ...relatedTasks.map((t) => ['Action Item', t.title, t.assignee, `${getEffectiveTaskStatus(t, today)} (${t.deadline})`]),
      ],
      jsonObject: {
        reportType: kind,
        generatedAt: new Date().toISOString(),
        meeting: selectedMeeting ?? null,
        notes: note ?? null,
        decisions: relatedDecisions,
        actionItems: relatedTasks,
      },
    };
  }

  if (kind === 'action_items') {
    const rows = db.tasks.map((t) => {
      const eff = getEffectiveTaskStatus(t, today);
      const mtg = t.meetingId ? meetingMap.get(t.meetingId)?.title ?? 'Unlinked' : 'Standalone';
      return [t.title, t.assignee, t.priority, eff, t.deadline, mtg];
    });
    return {
      title: 'MeetMind Action Item Report',
      filenameBase: `meetmind_action_items_${today}`,
      textLines: [
        'MEETMIND — ACTION ITEM REPORT',
        `Generated: ${today} | Total Tasks: ${db.tasks.length}`,
        '',
        ...rows.map(
          ([title, assignee, prio, status, due, mtg], idx) =>
            `${idx + 1}. [${status}] ${title} | Assignee: ${assignee} | Priority: ${prio} | Due: ${due} | Meeting: ${mtg}`
        ),
      ],
      csvHeaders: ['Task Title', 'Assignee', 'Priority', 'Effective Status', 'Deadline', 'Related Meeting'],
      csvRows: rows,
      jsonObject: {
        reportType: kind,
        generatedAt: new Date().toISOString(),
        total: db.tasks.length,
        tasks: db.tasks.map((t) => ({ ...t, effectiveStatus: getEffectiveTaskStatus(t, today) })),
      },
    };
  }

  if (kind === 'decisions') {
    const rows = db.decisions.map((d) => {
      const mtg = d.meetingId ? meetingMap.get(d.meetingId)?.title ?? 'Unlinked' : 'Standalone';
      return [d.title, d.owner, d.decisionDate, d.impact, d.status, mtg];
    });
    return {
      title: 'MeetMind Decision Register Report',
      filenameBase: `meetmind_decisions_${today}`,
      textLines: [
        'MEETMIND — DECISION REGISTER REPORT',
        `Generated: ${today} | Total Decisions: ${db.decisions.length}`,
        '',
        ...rows.map(
          ([title, owner, date, impact, status, mtg], idx) =>
            `${idx + 1}. [${status}] ${title} | Owner: ${owner} | Date: ${date} | Impact: ${impact} | Meeting: ${mtg}`
        ),
      ],
      csvHeaders: ['Decision Title', 'Owner', 'Decision Date', 'Impact', 'Status', 'Meeting'],
      csvRows: rows,
      jsonObject: {
        reportType: kind,
        generatedAt: new Date().toISOString(),
        total: db.decisions.length,
        decisions: db.decisions,
      },
    };
  }

  if (kind === 'weekly_report') {
    const { start, end } = getWeekBounds(today);
    const weekMeetings = db.meetings.filter(
      (m) => m.status !== 'Archived' && m.date >= start && m.date <= end
    );
    const weekTasks = db.tasks.filter((t) => t.deadline >= start && t.deadline <= addDays(end, 0));
    const rows = weekMeetings.map((m) => [
      m.date,
      `${m.startTime}-${m.endTime}`,
      m.title,
      m.meetingType,
      m.status,
      calculateDurationMinutes(m.startTime, m.endTime),
      m.participants.length,
    ]);
    return {
      title: `MeetMind Weekly Meeting Report (${start} to ${end})`,
      filenameBase: `meetmind_weekly_report_${start}`,
      textLines: [
        `MEETMIND — WEEKLY MEETING REPORT (${start} to ${end})`,
        `Meetings This Week: ${weekMeetings.length} | Tasks Due This Week: ${weekTasks.length}`,
        '',
        ...weekMeetings.map(
          (m) => `- ${m.date} ${m.startTime}-${m.endTime} | ${m.title} (${m.meetingType}, ${m.status})`
        ),
      ],
      csvHeaders: ['Date', 'Time', 'Title', 'Type', 'Status', 'Duration (min)', 'Participants'],
      csvRows: rows,
      jsonObject: {
        reportType: kind,
        weekStart: start,
        weekEnd: end,
        meetings: weekMeetings,
        tasksDue: weekTasks,
      },
    };
  }

  // productivity_report
  const kpis = computeDashboardKPIs(db.meetings, db.tasks, db.decisions, db.notes, today);
  const analytics = buildAnalyticsDatasets(db.meetings, db.tasks, db.decisions, today);
  return {
    title: 'MeetMind Productivity & Intelligence Report',
    filenameBase: `meetmind_productivity_${today}`,
    textLines: [
      'MEETMIND — PRODUCTIVITY REPORT',
      `Generated: ${today}`,
      `Productivity Score: ${kpis.productivityScore}/100`,
      `Total Active Meetings: ${kpis.totalMeetings} (${kpis.meetingsThisWeek} this week)`,
      `Average Meeting Duration: ${kpis.averageDurationMinutes} minutes`,
      `Action Items: ${kpis.totalTasks} total | ${kpis.completedTasks} completed | ${kpis.pendingTasks} pending | ${kpis.overdueTasks} overdue`,
      `Total Decisions Logged: ${db.decisions.length}`,
      '',
      'Top Participant Involvement:',
      ...analytics.participantInvolvement.map(
        (p) => `- ${p.name}: ${p.meetings} meetings, ${p.tasks} tasks`
      ),
    ],
    csvHeaders: ['Metric', 'Value'],
    csvRows: [
      ['Productivity Score', `${kpis.productivityScore}/100`],
      ['Total Active Meetings', kpis.totalMeetings],
      ['Meetings This Week', kpis.meetingsThisWeek],
      ['Average Meeting Duration (min)', kpis.averageDurationMinutes],
      ['Total Action Items', kpis.totalTasks],
      ['Completed Action Items', kpis.completedTasks],
      ['Pending Action Items', kpis.pendingTasks],
      ['Overdue Action Items', kpis.overdueTasks],
      ['Decisions Logged', db.decisions.length],
    ],
    jsonObject: {
      reportType: kind,
      generatedAt: new Date().toISOString(),
      kpis,
      analytics,
    },
  };
}

export function serializeCsv(headers: string[], rows: Array<Array<string | number>>): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  return [headerLine, ...bodyLines].join('\n');
}

export function createReportBlob(payload: ReportPayload, format: ExportFormat): { blob: Blob; filename: string } {
  if (format === 'json') {
    return {
      blob: new Blob([JSON.stringify(payload.jsonObject, null, 2)], { type: 'application/json' }),
      filename: `${payload.filenameBase}.json`,
    };
  }
  if (format === 'csv') {
    const csv = serializeCsv(payload.csvHeaders, payload.csvRows);
    return {
      blob: new Blob([csv], { type: 'text/csv;charset=utf-8' }),
      filename: `${payload.filenameBase}.csv`,
    };
  }
  if (format === 'txt') {
    return {
      blob: new Blob([payload.textLines.join('\n')], { type: 'text/plain;charset=utf-8' }),
      filename: `${payload.filenameBase}.txt`,
    };
  }

  // PDF via jsPDF
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 44;
  const maxWidth = 507;
  let y = 52;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(payload.title, margin, y);
  y += 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  for (const line of payload.textLines) {
    const wrapped = doc.splitTextToSize(line || ' ', maxWidth) as string[];
    for (const part of wrapped) {
      if (y > 780) {
        doc.addPage();
        y = 48;
      }
      doc.text(part, margin, y);
      y += 14;
    }
  }

  return {
    blob: doc.output('blob'),
    filename: `${payload.filenameBase}.pdf`,
  };
}

export function triggerBrowserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function buildReportPayloadAsync(
  kind: ReportKind,
  db: MeetMindDatabaseState,
  selectedMeetingId?: string
): Promise<ReportPayload> {
  await Promise.resolve();
  return buildReportPayload(kind, db, selectedMeetingId);
}

export async function createReportBlobAsync(
  payload: ReportPayload,
  format: ExportFormat
): Promise<{ blob: Blob; filename: string }> {
  await Promise.resolve();
  return createReportBlob(payload, format);
}
