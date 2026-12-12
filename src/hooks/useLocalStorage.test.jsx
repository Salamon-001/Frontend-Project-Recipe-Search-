// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import useLocalStorage from './useLocalStorage.js';

describe('useLocalStorage', () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it('uses the initial value when there is no saved value', () => {
    const { result } = renderHook(() => useLocalStorage('test-value', 'starting value'));
    expect(result.current[0]).toBe('starting value');
  });

  it('persists updates to localStorage', async () => {
    const { result } = renderHook(() => useLocalStorage('test-value', []));
    act(() => result.current[1](['recipe']));

    await waitFor(() => {
      expect(JSON.parse(window.localStorage.getItem('test-value'))).toEqual(['recipe']);
    });
  });

  it('recovers from malformed JSON with the initial value', () => {
    window.localStorage.setItem('test-value', '{broken');
    const { result } = renderHook(() => useLocalStorage('test-value', 'fallback'));
    expect(result.current[0]).toBe('fallback');
  });
});
