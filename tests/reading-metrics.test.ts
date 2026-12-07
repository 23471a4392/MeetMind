import { describe, expect, it } from 'vitest';
import { computeWordCount, estimateReadingMinutes } from '../src/utils/readingMetrics';

describe('Reading Metrics Utility', () => {
  it('counts words and estimates reading time cleanly', () => {
    expect(computeWordCount('')).toBe(0);
    expect(estimateReadingMinutes('')).toBe(0);
    expect(computeWordCount('One two three four five')).toBe(5);
    expect(estimateReadingMinutes('word '.repeat(250))).toBe(2);
  });
});
