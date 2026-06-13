// カレンダーグリッド用の週配列を作る(純関数 → ユニットテストしやすい)
import { eachDayOfInterval, endOfMonth, endOfWeek, startOfMonth, startOfWeek } from 'date-fns';

// 指定月を含むカレンダーの全日付を、日曜始まりの週(7日)ごとに返す。
// 月初を含む週の日曜 〜 月末を含む週の土曜まで(前後の月の日でグリッドを埋める)
export function buildCalendarWeeks(month: Date): Date[][] {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(month)),
    end: endOfWeek(endOfMonth(month)),
  });
  const weeks: Date[][] = [];
  for (let i = 0; i < days.length; i += 7) {
    weeks.push(days.slice(i, i + 7));
  }
  return weeks;
}
