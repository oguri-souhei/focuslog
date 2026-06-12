// useTimer ストアの stop() ペイロード計算テスト
// NOTE: stop() を「fetch しない純粋なアクション」に分離したことで、
// fake timers で Date.now を固定するだけでミリ秒単位の検証ができる(MSW 不要)。
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { useTimer } from '@/features/timer/stores/useTimer';

const BASE_TIME = new Date('2026-06-11T10:00:00.000Z');

describe('useTimer.stop', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(BASE_TIME);
    useTimer.setState({
      status: 'idle',
      startedAt: null,
      accumulatedMs: 0,
      description: '',
      projectId: null,
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('開始から5秒後に停止するとペイロードが正しく計算される', () => {
    useTimer.getState().start({ description: '設計作業', projectId: 'p1' });
    vi.advanceTimersByTime(5000);

    const payload = useTimer.getState().stop();

    expect(payload).toEqual({
      startedAt: '2026-06-11T10:00:00.000Z',
      stoppedAt: '2026-06-11T10:00:05.000Z',
      totalMs: 5000,
      description: '設計作業',
      projectId: 'p1',
    });
  });

  it('pause 中の時間は totalMs に含まれない', () => {
    useTimer.getState().start({ description: '実装', projectId: null });
    vi.advanceTimersByTime(3000); // 3秒作業
    useTimer.getState().pause();
    vi.advanceTimersByTime(10000); // 10秒休憩(カウントされない)
    useTimer.getState().resume();
    vi.advanceTimersByTime(2000); // 2秒作業

    const payload = useTimer.getState().stop();

    expect(payload.totalMs).toBe(5000);
    expect(payload.stoppedAt).toBe('2026-06-11T10:00:15.000Z');
    // startedAt は「停止時刻 - 実作業時間」(pause を除いた連続時間として記録)
    expect(payload.startedAt).toBe('2026-06-11T10:00:10.000Z');
  });

  it('stop 後に状態が idle にリセットされる', () => {
    useTimer.getState().start({ description: 'リセット確認', projectId: 'p2' });
    vi.advanceTimersByTime(1000);
    useTimer.getState().stop();

    const state = useTimer.getState();
    expect(state.status).toBe('idle');
    expect(state.startedAt).toBeNull();
    expect(state.accumulatedMs).toBe(0);
    expect(state.description).toBe('');
    expect(state.projectId).toBeNull();
  });
});
