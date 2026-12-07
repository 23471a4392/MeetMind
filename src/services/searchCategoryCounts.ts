import type { SearchHit, SearchResultCategory } from './searchEngine';

export function countHitsByCategory(hits: SearchHit[]): Record<SearchResultCategory, number> {
  const counts: Record<SearchResultCategory, number> = {
    all: hits.length,
    meeting: 0,
    transcript: 0,
    note: 0,
    decision: 0,
    task: 0,
    participant: 0,
  };
  for (const hit of hits) {
    counts[hit.category] += 1;
  }
  return counts;
}
