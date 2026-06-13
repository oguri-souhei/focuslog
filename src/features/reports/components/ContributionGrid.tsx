// 草(コントリビューション)グリッドのプレゼンテーション。
// データ取得はせず、渡された weeks を描画するだけ(クライアントフック不使用 = Server Component)。
import { format } from 'date-fns';
import type { ContributionWeek } from '@/features/reports/lib/buildContributionWeeks';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import styles from './ContributionHeatmap.module.scss';

// 行頭の曜日ラベル(日曜始まり: 0=日 .. 6=土)。GitHub 風に月・水・金だけ表示する
const WEEKDAY_LABELS: Record<number, string> = { 1: '月', 3: '水', 5: '金' };

export function ContributionGrid({ weeks }: { weeks: ContributionWeek[] }) {
  return (
    <div className={styles.container}>
      <div className={styles.weekdays} aria-hidden>
        {[0, 1, 2, 3, 4, 5, 6].map((row) => (
          <span key={row} className={styles.weekdayLabel}>
            {WEEKDAY_LABELS[row] ?? ''}
          </span>
        ))}
      </div>
      <div className={styles.grid}>
        {weeks.map((week, wi) => (
          <div key={wi} className={styles.week}>
            {week.map((day) => {
              const key = format(day.date, 'yyyy-MM-dd');
              // 範囲外はグリッド埋め用プレースホルダ(色なし・tooltip なし)
              if (!day.inRange) {
                return (
                  <div
                    key={key}
                    data-testid="contribution-cell"
                    className={styles.cell}
                    data-empty="true"
                  />
                );
              }
              const label = format(day.date, 'M/d');
              const title =
                day.totalMs > 0 ? `${label}: ${formatDuration(day.totalMs)}` : `${label}: 記録なし`;
              return (
                <div
                  key={key}
                  data-testid="contribution-cell"
                  className={styles.cell}
                  data-level={day.level}
                  title={title}
                />
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
