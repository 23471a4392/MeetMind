import { describe, expect, it } from 'vitest';
import { getViewportBreakpoint, isCompactViewport, TOUCH_MIN_TARGET_PX } from '../src/utils/responsive';

describe('Responsive breakpoint helpers (MM-91)', () => {
  it('classifies mobile, tablet, and desktop viewports accurately', () => {
    expect(getViewportBreakpoint(375)).toBe('mobile');
    expect(getViewportBreakpoint(768)).toBe('tablet');
    expect(getViewportBreakpoint(1280)).toBe('desktop');
    expect(isCompactViewport(640)).toBe(true);
    expect(isCompactViewport(1024)).toBe(false);
    expect(TOUCH_MIN_TARGET_PX).toBeGreaterThanOrEqual(36);
  });
});
