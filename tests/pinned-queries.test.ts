import { describe, expect, it } from 'vitest';
import { mergeSuggestionsWithPinned, togglePinnedQuery } from '../src/utils/pinnedQueries';

describe('Pinned Search Queries Helper', () => {
  it('toggles pinned searches case-insensitively and prioritizes them', () => {
    let pinned = togglePinnedQuery([], 'Security');
    expect(pinned).toEqual(['Security']);
    const merged = mergeSuggestionsWithPinned(pinned, ['roadmap', 'security']);
    expect(merged).toEqual(['Security', 'roadmap']);

    pinned = togglePinnedQuery(pinned, 'security');
    expect(pinned).toEqual([]);
  });
});
