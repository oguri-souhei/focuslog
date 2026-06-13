// 草(コントリビューション)ヒートマップ用の週配列を作る純関数。
// 日別合計(totalMs)を集計し、日曜始まりの週(列)× 7日(行)のグリッドにする。
// 「現在時刻」は引数 now で注入し、テストを安定させる(aggregate.ts と同じ思想)。
import { eachDayOfInterval, endOfWeek, format, isAfter, isBefore, startOfWeek } from 'date-fns';

const HOUR_MS = 60 * 60 * 1000;

// 1日の合計記録時間 → 濃淡レベル(0:なし 〜 4:最も濃い)
export function bucketLevel(totalMs: number): 0 | 1 | 2 | 3 | 4 {
  if (totalMs <= 0) return 0;
  if (totalMs < 1 * HOUR_MS) return 1;
  if (totalMs < 2 * HOUR_MS) return 2;
  if (totalMs < 4 * HOUR_MS) return 3;
  return 4;
}

export type ContributionDay = {
  date: Date;
  totalMs: number;
  level: 0 | 1 | 2 | 3 | 4;
  // yearStart 〜 now の範囲内か。範囲外の日はグリッド埋め用のプレースホルダ
  inRange: boolean;
};

export type ContributionWeek = ContributionDay[]; // 長さ7・日曜始まり

type Entry = { startedAt: Date; totalMs: number };

export function buildContributionWeeks(
  entries: Entry[],
  yearStart: Date,
  now: Date,
): ContributionWeek[] {
  // 日別合計を 'yyyy-MM-dd'(ローカル日付)キーで集計
  const totalsByDay = new Map<string, number>();
  for (const entry of entries) {
    const key = format(entry.startedAt, 'yyyy-MM-dd');
    totalsByDay.set(key, (totalsByDay.get(key) ?? 0) + entry.totalMs);
  }

  // グリッド範囲: 年初を含む週の日曜 〜 now を含む週の土曜(前後をプレースホルダで埋める)
  const gridStart = startOfWeek(yearStart);
  const gridEnd = endOfWeek(now);
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const weeks: ContributionWeek[] = [];
  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7).map((date): ContributionDay => {
      const totalMs = totalsByDay.get(format(date, 'yyyy-MM-dd')) ?? 0;
      // date は各日の 00:00。年初より前 / now より後ならグリッド埋め用
      const inRange = !isBefore(date, yearStart) && !isAfter(date, now);
      return { date, totalMs, level: bucketLevel(totalMs), inRange };
    });
    weeks.push(week);
  }
  return weeks;
}
