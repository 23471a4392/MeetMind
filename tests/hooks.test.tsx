import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDebounce } from '../src/hooks/useDebounce';

describe('useDebounce hook', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('delays value updates until delayMs elapses', () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ val }) => useDebounce(val, 250), {
      initialProps: { val: 'alpha' },
    });

    expect(result.current).toBe('alpha');
    rerender({ val: 'beta' });
    expect(result.current).toBe('alpha');

    act(() => {
      vi.advanceTimersByTime(249);
    });
    expect(result.current).toBe('alpha');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current).toBe('beta');
  });
});
