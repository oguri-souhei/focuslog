// レポート集計の純関数群(API / RSC の両方から再利用する)
import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  subDays,
  isSameDay,
  format,
} from 'date-fns';

export type ReportPeriod = 'today' | 'week' | 'month';

// NOTE: 「現在時刻」を new Date() で内部生成せず引数 now で注入する。
// 時刻依存を外に出すことで、テストでは任意の日付を固定でき、
// 実行タイミング(日付跨ぎ・週跨ぎ)によるフレークを防げる
export function getPeriodRange(period: ReportPeriod, now: Date): { from: Date; to: Date } {
  switch (period) {
    case 'today':
      return { from: startOfDay(now), to: endOfDay(now) };
    case 'week':
      // 週は月曜始まり(date-fns のデフォルトは日曜始まりなので明示する)
      return {
        from: startOfWeek(now, { weekStartsOn: 1 }),
        to: endOfWeek(now, { weekStartsOn: 1 }),
      };
    case 'month':
      return { from: startOfMonth(now), to: endOfMonth(now) };
    default: {
      const _exhaustive: never = period;
      throw new Error(`Unhandled period: ${_exhaustive as string}`);
    }
  }
}

// プロジェクト未設定エントリの表示用フォールバック
const NO_PROJECT_LABEL = '未分類';
const NO_PROJECT_COLOR = '#9e9e9e';

export type ProjectEntry = {
  totalMs: number;
  projectName: string | null;
  projectColor: string | null;
};

// 円グラフ用: プロジェクト別に totalMs を合算(labels / data / colors は同じ順序で対応)
export function sumByProject(entries: ProjectEntry[]): {
  labels: string[];
  data: number[];
  colors: string[];
} {
  const byProject = new Map<string, { totalMs: number; color: string }>();
  for (const entry of entries) {
    const label = entry.projectName ?? NO_PROJECT_LABEL;
    const current = byProject.get(label);
    if (current) {
      current.totalMs += entry.totalMs;
    } else {
      byProject.set(label, {
        totalMs: entry.totalMs,
        color: entry.projectColor ?? NO_PROJECT_COLOR,
      });
    }
  }

  const labels = [...byProject.keys()];
  return {
    labels,
    data: labels.map((label) => byProject.get(label)!.totalMs),
    colors: labels.map((label) => byProject.get(label)!.color),
  };
}

export type DailyEntry = {
  startedAt: Date;
  totalMs: number;
};

// 棒グラフ用: now を含む直近 days 日分の日別合計(古い日 → 今日の順)。
// エントリが無い日も 0 で埋めて、棒グラフの日付が欠けないようにする
export function sumByDay(
  entries: DailyEntry[],
  days: number,
  now: Date,
): { labels: string[]; data: number[] } {
  const labels: string[] = [];
  const data: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const day = subDays(now, i);
    labels.push(format(day, 'M/d'));
    data.push(
      entries
        .filter((entry) => isSameDay(entry.startedAt, day))
        .reduce((sum, entry) => sum + entry.totalMs, 0),
    );
  }
  return { labels, data };
}
