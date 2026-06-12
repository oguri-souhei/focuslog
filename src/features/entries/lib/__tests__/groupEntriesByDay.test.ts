import { describe, expect, it } from 'vitest';
import { groupEntriesByDay } from '@/features/entries/lib/groupEntriesByDay';

// タイムゾーン非依存にするため、'Z' なしのローカル時刻で指定する
// (startOfDay はローカルタイムゾーンで日付を切るため)
const entry = (id: string, startedAt: string, totalMs: number) => ({ id, startedAt, totalMs });

describe('groupEntriesByDay', () => {
  it('空配列は空配列を返す', () => {
    expect(groupEntriesByDay([])).toEqual([]);
  });

  it('同じ日のエントリは1グループにまとめられる', () => {
    const groups = groupEntriesByDay([
      entry('e1', '2026-06-10T15:00:00', 1000),
      entry('e2', '2026-06-10T09:00:00', 2000),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0]?.dateKey).toBe('2026-06-10');
    expect(groups[0]?.entries.map((e) => e.id)).toEqual(['e1', 'e2']);
  });

  it('異なる日のエントリは別グループになり、入力順(降順)が保たれる', () => {
    const groups = groupEntriesByDay([
      entry('e1', '2026-06-11T10:00:00', 1000),
      entry('e2', '2026-06-10T23:59:59', 2000),
      entry('e3', '2026-06-10T00:00:00', 3000),
      entry('e4', '2026-06-08T12:00:00', 4000),
    ]);

    expect(groups.map((g) => g.dateKey)).toEqual(['2026-06-11', '2026-06-10', '2026-06-08']);
    expect(groups[1]?.entries.map((e) => e.id)).toEqual(['e2', 'e3']);
  });

  it('日合計 totalMs が加算される', () => {
    const groups = groupEntriesByDay([
      entry('e1', '2026-06-10T15:00:00', 1500),
      entry('e2', '2026-06-10T09:00:00', 2500),
    ]);

    expect(groups[0]?.totalMs).toBe(4000);
  });

  it('表示用ラベルは「yyyy年M月d日」形式', () => {
    const groups = groupEntriesByDay([entry('e1', '2026-06-05T09:00:00', 1000)]);

    expect(groups[0]?.label).toBe('2026年6月5日');
  });
});
