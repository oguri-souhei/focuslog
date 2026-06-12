// 公開プロフィール用の集計ロジック(純粋関数 → Prisma 非依存でテストしやすい)

const DAY_MS = 24 * 60 * 60 * 1000;

// 日付を UTC ベースの yyyy-MM-dd キーに変換
function toUtcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * 連続記録日数(ストリーク)を計算する。
 * 今日に記録が無くても、昨日まで連続していればストリーク継続とみなす
 * (「今日まだ記録していないだけ」で 0 にしない UX 上の配慮)。
 *
 * NOTE: 日付の区切りは UTC ベースの yyyy-MM-dd で簡略化している。
 * 本来はユーザーごとのタイムゾーンで「1日」を区切るべきで、
 * プロフィールに timezone を持たせて Intl.DateTimeFormat で変換する拡張余地がある。
 * UTC のミリ秒演算は夏時間(DST)の影響を受けないため、日付の巻き戻しが単純な引き算で済む。
 */
export function computeStreak(entryDates: Date[], today: Date): number {
  const recordedDays = new Set(entryDates.map(toUtcDayKey));
  if (recordedDays.size === 0) return 0;

  // 今日(UTC)の 0 時から遡る。今日未記録なら昨日を起点にする
  let cursor = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  if (!recordedDays.has(toUtcDayKey(new Date(cursor)))) {
    cursor -= DAY_MS;
  }

  let streak = 0;
  while (recordedDays.has(toUtcDayKey(new Date(cursor)))) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return streak;
}

// totalMs の合計
export function sumTotalMs(entries: { totalMs: number }[]): number {
  return entries.reduce((acc, entry) => acc + entry.totalMs, 0);
}
