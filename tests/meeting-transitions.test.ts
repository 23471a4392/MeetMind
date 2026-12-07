import { describe, expect, it } from 'vitest';
import {
  canTransitionMeetingStatus,
  getAllowedStatusTransitions,
} from '../src/utils/meetingTransitions';

describe('Meeting Status Transitions', () => {
  it('validates allowed status transitions per lifecycle state', () => {
    expect(getAllowedStatusTransitions('Scheduled')).toContain('In Progress');
    expect(canTransitionMeetingStatus('Scheduled', 'Completed')).toBe(true);
    expect(canTransitionMeetingStatus('Archived', 'In Progress')).toBe(false);
  });
});
