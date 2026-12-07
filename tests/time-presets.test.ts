import { describe, expect, it } from 'vitest';
import { calculateEndTime, DURATION_PRESETS } from '../src/utils/timePresets';

describe('Time Duration Presets', () => {
  it('computes end time cleanly and clamps near midnight', () => {
    expect(DURATION_PRESETS).toContain(45);
    expect(calculateEndTime('09:30', 45)).toBe('10:15');
    expect(calculateEndTime('23:30', 60)).toBe('23:59');
  });
});
