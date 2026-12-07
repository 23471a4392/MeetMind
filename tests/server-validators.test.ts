import { describe, expect, it } from 'vitest';
import {
  validateDecisionPayload,
  validateMeetingPayload,
  validateTaskPayload,
} from '../server/src/validators';

describe('Server Payload Validators', () => {
  it('validates meeting, task, and decision payloads', () => {
    expect(
      validateMeetingPayload({
        title: 'Sync',
        date: '2026-12-07',
        startTime: '10:00',
        endTime: '10:45',
      }).ok
    ).toBe(true);
    expect(validateMeetingPayload({ title: 'Bad', date: '2026-12-07', startTime: '11:00', endTime: '10:00' }).ok).toBe(false);
    expect(validateTaskPayload({ title: 'Ship', deadline: '2026-12-09' }).ok).toBe(true);
    expect(validateDecisionPayload({ title: '' }).ok).toBe(false);
  });
});
