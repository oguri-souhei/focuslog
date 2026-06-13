// 経過時間のリアルタイム表示用カスタムフック
// useEffect + setInterval のクリーンアップを正しく書く例
import { useEffect, useState } from 'react';
import { useTimer } from '@/features/timer/stores/useTimer';

export function useElapsedTime(): number {
  const status = useTimer((s) => s.status);
  const startedAt = useTimer((s) => s.startedAt);
  const accumulatedMs = useTimer((s) => s.accumulatedMs);

  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const compute = () =>
      accumulatedMs + (status === 'running' && startedAt ? Date.now() - startedAt : 0);
    // 依存変化時に interval を待たず即座に反映するための同期 setState(意図的)
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setElapsed(compute());

    if (status !== 'running') return;

    const id = setInterval(() => {
      setElapsed(compute());
    }, 1000);
    return () => clearInterval(id);
  }, [status, startedAt, accumulatedMs]);

  return elapsed;
}
