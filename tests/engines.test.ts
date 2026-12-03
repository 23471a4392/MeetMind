import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import { buildAnalyticsDatasets, computeDashboardKPIs, getEffectiveTaskStatus } from '../src/services/analytics';
import { buildReportPayload, createReportBlob, serializeCsv } from '../src/services/exportEngine';
import { generateStructuredNotes, regenerateSingleSection } from '../src/services/notesEngine';
import { runGlobalSearch } from '../src/services/searchEngine';
import { buildIcsCalendar } from '../src/services/icsExport';
import { scanDeadlineNotifications } from '../src/services/notificationScanner';
import { dataRepository } from '../src/services/storage';
import {
  parseTranscriptFileContent,
  renameSpeakerInSegments,
} from '../src/services/transcriptParser';
import { addDays, detectMeetingConflicts, suggestNextAvailableSlot, toLocalDateKey } from '../src/utils/date';
import {
  demoHashPassword,
  escapeCsvCell,
  evaluatePasswordStrength,
  validateAudioFile,
  validateTranscriptFile,
  validateWorkspaceBackupJson,
} from '../src/utils/security';

describe('Security & Validation Utilities', () => {
  it('evaluates password strength accurately', () => {
    expect(evaluatePasswordStrength('abc').score).toBe(0);
    expect(evaluatePasswordStrength('MeetMind@2026').score).toBeGreaterThanOrEqual(3);
    expect(demoHashPassword('MeetMind@2026')).toBe(demoHashPassword('MeetMind@2026'));
  });

  it('escapes CSV formula injection prefixes', () => {
    expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(escapeCsvCell('+123')).toBe("'+123");
    expect(escapeCsvCell('-cmd')).toBe("'-cmd");
    expect(escapeCsvCell('@macro')).toBe("'@macro");
    expect(escapeCsvCell('Normal, text')).toBe('"Normal, text"');
  });

  it('validates transcript and audio file types and size limits', () => {
    const goodVtt = new File(['WEBVTT\n\n00:00:01.000 --> 00:00:03.000\nElena: Hi'], 'call.vtt', {
      type: 'text/vtt',
    });
    expect(validateTranscriptFile(goodVtt).valid).toBe(true);

    const badExe = new File(['binary'], 'malware.exe', { type: 'application/octet-stream' });
    expect(validateTranscriptFile(badExe).valid).toBe(false);
    expect(validateAudioFile(badExe).valid).toBe(false);
  });

  it('rejects malformed workspace backup JSON and accepts valid schemas', () => {
    expect(validateWorkspaceBackupJson('not-json').ok).toBe(false);
    expect(validateWorkspaceBackupJson('{"meetings":[]}').ok).toBe(false);
    expect(
      validateWorkspaceBackupJson('{"meetings":[{"id":""}],"tasks":[],"decisions":[]}').ok
    ).toBe(false);

    const valid = JSON.stringify(buildSeedDatabase());
    expect(validateWorkspaceBackupJson(valid).ok).toBe(true);
  });
});

describe('Transcript Importer & Speaker Editor', () => {
  it('parses WebVTT cues with speaker attribution and renames speakers', () => {
    const vtt = [
      'WEBVTT',
      '',
      '00:00:05.000 --> 00:00:10.000',
      '<v Speaker 1>Let us review the Q4 roadmap.',
      '',
      '00:00:12.000 --> 00:00:18.000',
      'Marcus Chen: Architecture is ready.',
    ].join('\n');

    const segments = parseTranscriptFileContent('demo.vtt', vtt);
    expect(segments).toHaveLength(2);
    expect(segments[0].speaker).toBe('Speaker 1');
    expect(segments[0].timestamp).toBe('00:00:05');
    expect(segments[1].speaker).toBe('Marcus Chen');

    const renamed = renameSpeakerInSegments(segments, 'Speaker 1', 'Elena Vance');
    expect(renamed[0].speaker).toBe('Elena Vance');
  });
});

describe('Local Structured Notes Engine', () => {
  it('generates all 9 structured sections and supports single-section regeneration', () => {
    const input = {
      meetingTitle: 'Release Readiness Review',
      transcript:
        '[00:00:10] Elena Vance: Decision: Ship milestone 1 on Friday.\n' +
        '[00:01:00] Marcus Chen: Risk: Browser IndexedDB quota needs a 50 MB audio cap.\n' +
        '[00:02:00] Amara Okafor: I will run the full Vitest suite before sign-off. Question: Is mobile tested?',
      participants: ['Elena Vance', 'Marcus Chen', 'Amara Okafor'],
      agenda: ['Confirm Friday release', 'Verify QA checks'],
      style: 'detailed' as const,
    };

    const { sections, markdownContent } = generateStructuredNotes(input);
    expect(sections.executiveSummary).toContain('Release Readiness Review');
    expect(sections.objectives).toContain('Confirm Friday release');
    expect(sections.keyDecisions[0]).toContain('Decision:');
    expect(sections.risksAndConcerns[0]).toContain('Risk:');
    expect(sections.unresolvedQuestions[0]).toContain('?');
    expect(markdownContent).toContain('## 9. Follow-up Meeting Suggestions');

    const regen = regenerateSingleSection('nextSteps', {
      ...input,
      style: 'concise',
    });
    expect(Array.isArray(regen)).toBe(true);
  });
});

describe('Analytics, Overdue Detection & Calendar Conflicts', () => {
  it('derives Overdue status dynamically and recalculates KPIs on changes', () => {
    const db = buildSeedDatabase();
    const today = toLocalDateKey();

    expect(
      getEffectiveTaskStatus({ status: 'In Progress', deadline: addDays(today, -1) }, today)
    ).toBe('Overdue');
    expect(
      getEffectiveTaskStatus({ status: 'Completed', deadline: addDays(today, -5) }, today)
    ).toBe('Completed');

    const kpis = computeDashboardKPIs(db.meetings, db.tasks, db.decisions, db.notes, today);
    expect(kpis.totalMeetings).toBeGreaterThanOrEqual(15);
    expect(kpis.totalTasks).toBeGreaterThanOrEqual(30);
    expect(kpis.overdueTasks).toBeGreaterThan(0);

    const analytics = buildAnalyticsDatasets(db.meetings, db.tasks, db.decisions, today);
    expect(analytics.meetingsPerWeek.length).toBeGreaterThan(0);
    expect(analytics.participantInvolvement.length).toBeGreaterThan(0);
  });

  it('detects overlapping meeting schedule conflicts', () => {
    const db = buildSeedDatabase();
    const target = db.meetings[0];
    const conflicts = detectMeetingConflicts(
      {
        id: 'new-candidate',
        date: target.date,
        startTime: target.startTime,
        endTime: target.endTime,
      },
      db.meetings
    );
    expect(conflicts.some((c) => c.id === target.id)).toBe(true);

    const slot = suggestNextAvailableSlot(target.date, 45, db.meetings);
    expect(slot).not.toBeNull();
    if (slot) {
      expect(
        detectMeetingConflicts(
          { id: 'probe', date: target.date, startTime: slot.startTime, endTime: slot.endTime },
          db.meetings
        )
      ).toHaveLength(0);
    }

    const fullDayMeeting = {
      ...db.meetings[0],
      id: 'all-day-blocker',
      date: '2026-12-20',
      startTime: '09:00',
      endTime: '18:00',
      status: 'Scheduled' as const,
    };
    expect(suggestNextAvailableSlot('2026-12-20', 45, [fullDayMeeting])).toBeNull();
  });
});

describe('Global Search & Multi-Format Export Engine', () => {
  it('returns ranked matching hits and supports participant/date filters', () => {
    const db = buildSeedDatabase();
    const hits = runGlobalSearch(db, 'Northstar');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits[0].title.toLowerCase()).toContain('northstar');
    expect(hits[0].score).toBeGreaterThanOrEqual(hits[hits.length - 1].score);

    const sofiaHits = runGlobalSearch(db, 'Northstar', 'all', { participant: 'Sofia Alvarez' });
    expect(sofiaHits.length).toBeGreaterThan(0);
  });

  it('builds real PDF, CSV, TXT, and JSON blobs from stored data', () => {
    const db = buildSeedDatabase();
    const payload = buildReportPayload('action_items', db);
    const csvText = serializeCsv(payload.csvHeaders, payload.csvRows);
    expect(csvText).toContain('Task Title,Assignee,Priority');

    const pdf = createReportBlob(payload, 'pdf');
    const csv = createReportBlob(payload, 'csv');
    const txt = createReportBlob(payload, 'txt');
    const json = createReportBlob(payload, 'json');

    expect(pdf.filename.endsWith('.pdf')).toBe(true);
    expect(pdf.blob.size).toBeGreaterThan(100);
    expect(csv.filename.endsWith('.csv')).toBe(true);
    expect(txt.filename.endsWith('.txt')).toBe(true);
    expect(json.filename.endsWith('.json')).toBe(true);
  });
});

describe('Storage Quota & Orphan Audio Pruning', () => {
  it('prunes unreferenced audio recordings while keeping linked ones', async () => {
    await dataRepository.saveAudioRecording({
      id: 'aud-keep',
      title: 'Linked Audio',
      mimeType: 'audio/webm',
      durationSeconds: 12,
      blob: new Blob(['keep-audio'], { type: 'audio/webm' }),
      createdAt: new Date().toISOString(),
    });
    await dataRepository.saveAudioRecording({
      id: 'aud-orphan',
      title: 'Orphan Audio',
      mimeType: 'audio/webm',
      durationSeconds: 8,
      blob: new Blob(['orphan-audio'], { type: 'audio/webm' }),
      createdAt: new Date().toISOString(),
    });

    const removed = await dataRepository.pruneOrphanedAudioRecordings(['aud-keep']);
    expect(removed).toBe(1);
    const remaining = await dataRepository.listAudioRecordings();
    expect(remaining.map((r) => r.id)).toEqual(['aud-keep']);
    const diag = await dataRepository.getStorageDiagnostics();
    expect(diag.audioCount).toBe(1);
  });
});

describe('RFC 5545 ICS Calendar Export', () => {
  it('generates valid VCALENDAR and escapes special characters', () => {
    const db = buildSeedDatabase();
    const sample = {
      ...db.meetings[0],
      title: 'Budget, Planning; & Review',
      description: 'Line 1\nLine 2',
    };
    const ics = buildIcsCalendar([sample]);
    expect(ics).toContain('BEGIN:VCALENDAR');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('SUMMARY:Budget\\, Planning\\; & Review');
    expect(ics).toContain('END:VCALENDAR');
  });
});

describe('Automated Deadline Notification Scanner', () => {
  it('generates deduplicated alerts and respects overdueAlerts preference', () => {
    const db = buildSeedDatabase();
    const today = toLocalDateKey();
    const suppressed = scanDeadlineNotifications(db.tasks, [], today, false);
    expect(suppressed).toHaveLength(0);

    const firstPass = scanDeadlineNotifications(db.tasks, [], today, true);
    expect(firstPass.length).toBeGreaterThan(0);

    const secondPass = scanDeadlineNotifications(db.tasks, firstPass, today, true);
    expect(secondPass.some((n) => firstPass.some((f) => f.id === n.id))).toBe(false);
  });
});
