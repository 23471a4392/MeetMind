import type { MeetMindDatabaseState } from '../types';

export type SearchResultCategory =
  | 'all'
  | 'meeting'
  | 'transcript'
  | 'note'
  | 'decision'
  | 'task'
  | 'participant';

export interface SearchHit {
  id: string;
  category: Exclude<SearchResultCategory, 'all'>;
  title: string;
  subtitle: string;
  snippet: string;
  path: string;
  date?: string;
}

function makeSnippet(haystack: string, query: string, maxLen = 140): string {
  const clean = haystack.replace(/\s+/g, ' ').trim();
  if (!query) return clean.slice(0, maxLen);
  const idx = clean.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return clean.slice(0, maxLen);
  const start = Math.max(0, idx - 35);
  const end = Math.min(clean.length, start + maxLen);
  return `${start > 0 ? '...' : ''}${clean.slice(start, end)}${end < clean.length ? '...' : ''}`;
}

export function runGlobalSearch(
  db: MeetMindDatabaseState,
  rawQuery: string,
  category: SearchResultCategory = 'all'
): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  if (category === 'all' || category === 'meeting') {
    for (const m of db.meetings) {
      const hay = `${m.title} ${m.description} ${m.participants.join(' ')} ${m.agenda.join(' ')} ${m.tags.join(' ')}`;
      if (hay.toLowerCase().includes(q)) {
        hits.push({
          id: `m-${m.id}`,
          category: 'meeting',
          title: m.title,
          subtitle: `${m.meetingType} • ${m.date} • ${m.status}`,
          snippet: makeSnippet(m.description || m.agenda.join(' | '), q),
          path: `/meetings/${m.id}`,
          date: m.date,
        });
      }
    }
  }

  if (category === 'all' || category === 'transcript') {
    for (const tr of db.transcripts) {
      const hay = `${tr.title} ${tr.rawText}`;
      if (hay.toLowerCase().includes(q)) {
        hits.push({
          id: `tr-${tr.id}`,
          category: 'transcript',
          title: tr.title,
          subtitle: `Transcript • ${tr.segments.length} segments`,
          snippet: makeSnippet(tr.rawText, q),
          path: `/transcripts/${tr.id}`,
        });
      }
    }
  }

  if (category === 'all' || category === 'note') {
    for (const n of db.notes) {
      const hay = `${n.meetingTitle} ${n.sections.executiveSummary} ${n.markdownContent}`;
      if (hay.toLowerCase().includes(q)) {
        hits.push({
          id: `n-${n.id}`,
          category: 'note',
          title: `${n.meetingTitle} (Notes)`,
          subtitle: `${n.style.toUpperCase()} notes`,
          snippet: makeSnippet(n.sections.executiveSummary || n.markdownContent, q),
          path: `/notes/${n.id}`,
        });
      }
    }
  }

  if (category === 'all' || category === 'decision') {
    for (const d of db.decisions) {
      const hay = `${d.title} ${d.description} ${d.owner} ${d.impact} ${d.status}`;
      if (hay.toLowerCase().includes(q)) {
        hits.push({
          id: `d-${d.id}`,
          category: 'decision',
          title: d.title,
          subtitle: `Decision • ${d.status} • Owner: ${d.owner}`,
          snippet: makeSnippet(d.description, q),
          path: '/decisions',
          date: d.decisionDate,
        });
      }
    }
  }

  if (category === 'all' || category === 'task') {
    for (const t of db.tasks) {
      const hay = `${t.title} ${t.description} ${t.assignee} ${t.priority} ${t.status}`;
      if (hay.toLowerCase().includes(q)) {
        hits.push({
          id: `t-${t.id}`,
          category: 'task',
          title: t.title,
          subtitle: `Action Item • ${t.priority} • Assignee: ${t.assignee}`,
          snippet: makeSnippet(t.description || t.title, q),
          path: `/action-items/${t.id}`,
          date: t.deadline,
        });
      }
    }
  }

  if (category === 'all' || category === 'participant') {
    for (const p of db.participants) {
      const hay = `${p.name} ${p.email} ${p.role} ${p.department}`;
      if (hay.toLowerCase().includes(q)) {
        hits.push({
          id: `p-${p.id}`,
          category: 'participant',
          title: p.name,
          subtitle: `${p.role} • ${p.department}`,
          snippet: p.email,
          path: '/meetings',
        });
      }
    }
  }

  return hits;
}

export function getSearchSuggestions(db: MeetMindDatabaseState): string[] {
  const tags = db.meetings.flatMap((m) => m.tags);
  const people = db.participants.slice(0, 4).map((p) => p.name.split(' ')[0]);
  return Array.from(new Set([...db.searchHistory, ...tags, ...people])).slice(0, 8);
}
