// エントリの日別グルーピング(純関数 → ユニットテストしやすい)
import { format, startOfDay } from 'date-fns';

// グルーピングに必要な最小限のフィールドだけ要求する
// (API レスポンスの型に依存させず、ジェネリクスで要素型をそのまま返す)
type GroupableEntry = {
  startedAt: string;
  totalMs: number;
};

export type DayGroup<T extends GroupableEntry> = {
  dateKey: string; // 'yyyy-MM-dd'(React の key 用)
  label: string; // 'yyyy年M月d日'(表示用)
  totalMs: number; // 日合計
  entries: T[];
};

// 入力は startedAt 降順を想定。Map は挿入順を保持するので
// グループも新しい日付から順に並ぶ。
export function groupEntriesByDay<T extends GroupableEntry>(entries: T[]): DayGroup<T>[] {
  const groups = new Map<string, DayGroup<T>>();
  for (const entry of entries) {
    const day = startOfDay(new Date(entry.startedAt));
    const dateKey = format(day, 'yyyy-MM-dd');
    let group = groups.get(dateKey);
    if (!group) {
      group = { dateKey, label: format(day, 'yyyy年M月d日'), totalMs: 0, entries: [] };
      groups.set(dateKey, group);
    }
    group.totalMs += entry.totalMs;
    group.entries.push(entry);
  }
  return Array.from(groups.values());
}
