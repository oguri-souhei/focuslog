// 経過時間をフォーマット(HH:MM:SS)
// 純粋関数 → テストしやすい(Vitest で検証推奨)
export function formatDuration(ms: number): string {
  if (ms < 0) ms = 0;
  const totalSec = Math.floor(ms / 1000);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

// タイマーステータスのラベル(never exhaustive チェックの例)
import type { TimerStatus } from '@/features/timer/stores/useTimer';

export function getTimerLabel(status: TimerStatus): string {
  switch (status) {
    case 'idle':
      return '開始';
    case 'running':
      return '一時停止';
    case 'paused':
      return '再開';
    default: {
      const _exhaustive: never = status;
      throw new Error(`Unhandled status: ${_exhaustive as string}`);
    }
  }
}
