// useLocalStorage のテスト(実装後に通るようになる)
// TODO(必須): useLocalStorage を実装してから、このテストを通すこと
import { describe, it, expect, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

describe('useLocalStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it.todo('初期値: localStorage に値がなければ initial を返す', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'init'));
    expect(result.current[0]).toBe('init');
  });

  it.todo('setValue で localStorage に書き込まれる', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'init'));
    act(() => result.current[1]('updated'));
    expect(localStorage.getItem('test-key')).toBe(JSON.stringify('updated'));
  });

  it.todo('再マウント時に localStorage の値が復元される', () => {
    localStorage.setItem('test-key', JSON.stringify('stored'));
    const { result } = renderHook(() => useLocalStorage('test-key', 'init'));
    expect(result.current[0]).toBe('stored');
  });
});
