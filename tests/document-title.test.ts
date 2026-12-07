import { describe, expect, it } from 'vitest';
import { formatWorkspaceTitle } from '../src/utils/documentTitle';

describe('Document Title Unread Sync Helper', () => {
  it('prefixes unread count only when greater than zero', () => {
    expect(formatWorkspaceTitle('MeetMind', 0)).toBe('MeetMind');
    expect(formatWorkspaceTitle('MeetMind', 4)).toBe('(4) MeetMind');
  });
});
