import type { MeetMindDatabaseState } from '../types';

export type SearchResultCategory =
  | 'all'
  | 'meeting'
  | 'transcript'
  | 'note'
  | 'decision'
  | 'task'
  | 'participant';

export interface SearchFilters {
  dateFrom?: string;
  dateTo?: string;
  participant?: string;
}

export interface SearchHit {
  id: string;
  category: Exclude<SearchResultCategory, 'all'>;
  title: string;
  subtitle: string;
  snippet: string;
  path: string;
  date?: string;
  score: number;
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

function scoreMatch(q: string, fields: Array<{ text: string; weight: number }>): number {
  let score = 0;
  for (const field of fields) {
    if (field.text.toLowerCase().includes(q)) {
      score += field.weight;
    }
  }
  return score;
}

function matchesDateFilter(date: string | undefined, filters?: SearchFilters): boolean {
  if (!filters?.dateFrom && !filters?.dateTo) return true;
  if (!date) return false;
  if (filters.dateFrom && date < filters.dateFrom) return false;
  if (filters.dateTo && date > filters.dateTo) return false;
  return true;
}

export function runGlobalSearch(
  db: MeetMindDatabaseState,
  rawQuery: string,
  category: SearchResultCategory = 'all',
  filters?: SearchFilters
): SearchHit[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const personFilter = filters?.participant?.trim().toLowerCase();
  const hits: SearchHit[] = [];

  if (category === 'all' || category === 'meeting') {
    for (const m of db.meetings) {
      if (!matchesDateFilter(m.date, filters)) continue;
      if (
        personFilter &&
        !m.participants.some((p) => p.toLowerCase().includes(personFilter)) &&
        !m.organizer.toLowerCase().includes(personFilter)
      ) {
        continue;
      }
      const score = scoreMatch(q, [
        { text: m.title, weight: 30 },
        { text: m.tags.join(' '), weight: 20 },
        { text: m.description, weight: 12 },
        { text: `${m.participants.join(' ')} ${m.agenda.join(' ')}`, weight: 6 },
      ]);
      if (score > 0) {
        hits.push({
          id: `m-${m.id}`,
          category: 'meeting',
          title: m.title,
          subtitle: `${m.meetingType} • ${m.date} • ${m.status}`,
          snippet: makeSnippet(m.description || m.agenda.join(' | '), q),
          path: `/meetings/${m.id}`,
          date: m.date,
          score,
        });
      }
    }
  }

  if (category === 'all' || category === 'transcript') {
    for (const tr of db.transcripts) {
      const trDate = tr.createdAt.slice(0, 10);
      if (!matchesDateFilter(trDate, filters)) continue;
      if (personFilter && !tr.rawText.toLowerCase().includes(personFilter)) continue;
      const score = scoreMatch(q, [
        { text: tr.title, weight: 30 },
        { text: tr.rawText, weight: 8 },
      ]);
      if (score > 0) {
        hits.push({
          id: `tr-${tr.id}`,
          category: 'transcript',
          title: tr.title,
          subtitle: `Transcript • ${tr.segments.length} segments`,
          snippet: makeSnippet(tr.rawText, q),
          path: `/transcripts/${tr.id}`,
          date: trDate,
          score,
        });
      }
    }
  }

  if (category === 'all' || category === 'note') {
    for (const n of db.notes) {
      const nDate = n.updatedAt.slice(0, 10);
      if (!matchesDateFilter(nDate, filters)) continue;
      if (personFilter && !n.markdownContent.toLowerCase().includes(personFilter)) continue;
      const score = scoreMatch(q, [
        { text: n.meetingTitle, weight: 28 },
        { text: n.sections.executiveSummary, weight: 14 },
        { text: n.markdownContent, weight: 6 },
      ]);
      if (score > 0) {
        hits.push({
          id: `n-${n.id}`,
          category: 'note',
          title: `${n.meetingTitle} (Notes)`,
          subtitle: `${n.style.toUpperCase()} notes`,
          snippet: makeSnippet(n.sections.executiveSummary || n.markdownContent, q),
          path: `/notes/${n.id}`,
          date: nDate,
          score,
        });
      }
    }
  }

  if (category === 'all' || category === 'decision') {
    for (const d of db.decisions) {
      if (!matchesDateFilter(d.decisionDate, filters)) continue;
      if (personFilter && !d.owner.toLowerCase().includes(personFilter)) continue;
      const score = scoreMatch(q, [
        { text: d.title, weight: 30 },
        { text: d.description, weight: 12 },
        { text: `${d.owner} ${d.impact} ${d.status}`, weight: 6 },
      ]);
      if (score > 0) {
        hits.push({
          id: `d-${d.id}`,
          category: 'decision',
          title: d.title,
          subtitle: `Decision • ${d.status} • Owner: ${d.owner}`,
          snippet: makeSnippet(d.description, q),
          path: '/decisions',
          date: d.decisionDate,
          score,
        });
      }
    }
  }

  if (category === 'all' || category === 'task') {
    for (const t of db.tasks) {
      if (!matchesDateFilter(t.deadline, filters)) continue;
      if (personFilter && !t.assignee.toLowerCase().includes(personFilter)) continue;
      const score = scoreMatch(q, [
        { text: t.title, weight: 30 },
        { text: t.description, weight: 12 },
        { text: `${t.assignee} ${t.priority} ${t.status}`, weight: 6 },
      ]);
      if (score > 0) {
        hits.push({
          id: `t-${t.id}`,
          category: 'task',
          title: t.title,
          subtitle: `Action Item • ${t.priority} • Assignee: ${t.assignee}`,
          snippet: makeSnippet(t.description || t.title, q),
          path: `/action-items/${t.id}`,
          date: t.deadline,
          score,
        });
      }
    }
  }

  if ((category === 'all' || category === 'participant') && !filters?.dateFrom && !filters?.dateTo) {
    for (const p of db.participants) {
      if (personFilter && !p.name.toLowerCase().includes(personFilter)) continue;
      const score = scoreMatch(q, [
        { text: p.name, weight: 30 },
        { text: `${p.role} ${p.department} ${p.email}`, weight: 10 },
      ]);
      if (score > 0) {
        hits.push({
          id: `p-${p.id}`,
          category: 'participant',
          title: p.name,
          subtitle: `${p.role} • ${p.department}`,
          snippet: p.email,
          path: '/meetings',
          score,
        });
      }
    }
  }

  return hits.sort((a, b) => b.score - a.score);
}

export function getSearchSuggestions(db: MeetMindDatabaseState): string[] {
  const tags = db.meetings.flatMap((m) => m.tags);
  const people = db.participants.slice(0, 4).map((p) => p.name.split(' ')[0]);
  return Array.from(new Set([...db.searchHistory, ...tags, ...people])).slice(0, 8);
}
