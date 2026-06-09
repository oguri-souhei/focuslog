// formatDuration の純粋関数テスト
import { describe, it, expect } from 'vitest';
import { formatDuration, getTimerLabel } from '@/features/timer/lib/formatDuration';

describe('formatDuration', () => {
  it('0ms → 00:00:00', () => {
    expect(formatDuration(0)).toBe('00:00:00');
  });

  it('1秒 → 00:00:01', () => {
    expect(formatDuration(1000)).toBe('00:00:01');
  });

  it('1時間 → 01:00:00', () => {
    expect(formatDuration(60 * 60 * 1000)).toBe('01:00:00');
  });

  it('1h 23m 45s → 01:23:45', () => {
    expect(formatDuration((1 * 3600 + 23 * 60 + 45) * 1000)).toBe('01:23:45');
  });

  it('負の値は 00:00:00', () => {
    expect(formatDuration(-1000)).toBe('00:00:00');
  });
});

describe('getTimerLabel', () => {
  it('idle → 開始', () => {
    expect(getTimerLabel('idle')).toBe('開始');
  });

  it('running → 一時停止', () => {
    expect(getTimerLabel('running')).toBe('一時停止');
  });

  it('paused → 再開', () => {
    expect(getTimerLabel('paused')).toBe('再開');
  });
});
