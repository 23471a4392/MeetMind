import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebounce } from '../src/hooks/useDebounce';
import { useLocalStorageState } from '../src/hooks/useLocalStorageState';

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

describe('useLocalStorageState hook', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists JSON values and recovers gracefully from malformed JSON', () => {
    localStorage.setItem('mm_test_key', '{bad-json');
    const { result } = renderHook(() => useLocalStorageState('mm_test_key', { count: 1 }));
    expect(result.current[0]).toEqual({ count: 1 });

    act(() => {
      result.current[1]((prev) => ({ count: prev.count + 4 }));
    });
    expect(result.current[0]).toEqual({ count: 5 });
    expect(localStorage.getItem('mm_test_key')).toBe('{"count":5}');
  });
});
