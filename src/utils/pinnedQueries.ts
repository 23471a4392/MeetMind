import { sanitizeSingleLine } from './security';

export function togglePinnedQuery(pinned: string[], query: string): string[] {
  const clean = sanitizeSingleLine(query, 80);
  if (!clean) return pinned;
  const exists = pinned.some((p) => p.toLowerCase() === clean.toLowerCase());
  if (exists) {
    return pinned.filter((p) => p.toLowerCase() !== clean.toLowerCase());
  }
  return [clean, ...pinned].slice(0, 8);
}

export function mergeSuggestionsWithPinned(pinned: string[], suggestions: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of [...pinned, ...suggestions]) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
    }
  }
  return out;
}
