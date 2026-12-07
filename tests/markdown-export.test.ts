import { describe, expect, it } from 'vitest';
import { buildSeedDatabase } from '../src/data/seedData';
import {
  buildMeetingMarkdownReport,
  buildTasksMarkdownReport,
} from '../src/services/markdownExport';

describe('Markdown Report Exporter', () => {
  it('builds structured Markdown reports for meetings and tasks', () => {
    const db = buildSeedDatabase();
    const mtg = db.meetings[0];
    const md = buildMeetingMarkdownReport(
      mtg,
      db.notes.find((n) => n.meetingId === mtg.id),
      db.tasks.filter((t) => t.meetingId === mtg.id),
      db.decisions.filter((d) => d.meetingId === mtg.id)
    );
    expect(md).toContain(`# ${mtg.title}`);
    expect(md).toContain('## Decisions');
    expect(md).toContain('## Action Items');

    const tableMd = buildTasksMarkdownReport(db.tasks.slice(0, 3));
    expect(tableMd).toContain('| Task | Assignee |');
  });
});
