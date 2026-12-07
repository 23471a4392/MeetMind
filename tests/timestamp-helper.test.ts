import { describe, expect, it } from 'vitest';
import {
  formatCueTimestamp,
  nextIncrementalTimestamp,
} from '../src/utils/timestampHelper';

describe('Transcript Timestamp Helper', () => {
  it('increments HH:MM:SS timestamps deterministically', () => {
    expect(formatCueTimestamp(65)).toBe('00:01:05');
    expect(nextIncrementalTimestamp('00:01:45', 30)).toBe('00:02:15');
  });
});
