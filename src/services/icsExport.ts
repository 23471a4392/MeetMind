import type { Meeting } from '../types';

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

function toIcsLocalTimestamp(dateKey: string, time24: string): string {
  const datePart = dateKey.replace(/-/g, '');
  const timePart = `${time24.replace(':', '')}00`;
  return `${datePart}T${timePart}`;
}

export function getLocalTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local';
  } catch {
    return 'Local';
  }
}

export function buildIcsCalendar(meetings: Meeting[], calendarName = 'MeetMind Schedule'): string {
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MeetMind//Meeting Intelligence//EN',
    `X-WR-CALNAME:${escapeIcsText(calendarName)}`,
  ];

  for (const m of meetings) {
    if (!m.date || !m.startTime || !m.endTime) continue;
    const descParts = [
      m.description,
      m.organizer ? `Organizer: ${m.organizer}` : '',
      m.participants.length > 0 ? `Participants: ${m.participants.join(', ')}` : '',
      m.agenda.length > 0 ? `Agenda:\n- ${m.agenda.join('\n- ')}` : '',
    ].filter(Boolean);

    lines.push(
      'BEGIN:VEVENT',
      `UID:${m.id}@meetmind.local`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${toIcsLocalTimestamp(m.date, m.startTime)}`,
      `DTEND:${toIcsLocalTimestamp(m.date, m.endTime)}`,
      `SUMMARY:${escapeIcsText(m.title)}`,
      `DESCRIPTION:${escapeIcsText(descParts.join('\n\n'))}`,
      `CATEGORIES:${escapeIcsText(m.meetingType)}`,
      `STATUS:${m.status === 'Cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
      'END:VEVENT'
    );
  }

  lines.push('END:VCALENDAR');
  return `${lines.join('\r\n')}\r\n`;
}
