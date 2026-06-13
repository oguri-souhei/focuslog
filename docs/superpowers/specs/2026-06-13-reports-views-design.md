# レポートページ拡張(Issue 14 / 15)設計

- 日付: 2026-06-13
- ブランチ: `feature/14-15-reports-views`(`main` から git worktree で分岐)
- 対象 Issue:
  - #14 リスト/カレンダー View をレポートに追加(履歴タブは残す)
  - #15 レポートページに GitHub の草(コントリビューション)View を追加

## 背景・目的

レポートページ(`/reports`)を、時間記録の俯瞰ハブにする。

- Issue 14: 現在 `/entries`(履歴)にしかないリスト/カレンダー切替 View を、レポートページにも表示する。**履歴タブ(`/entries`)とサイドバーは変更しない**(ユーザー判断で「残す」)。
- Issue 15: 1年単位の活動量を一目で把握できる「草」ヒートマップを、レポートページ**最上部に常時表示**する(タブ切替ではない)。

## スコープ

### やること

- レポートページに草ヒートマップ(今年 1/1〜現在)を最上部に追加。
- レポートページ下部に既存 `EntriesView`(リスト/カレンダー切替)を追加。

### やらないこと

- `/entries` ページ・サイドバーナビの変更(履歴タブは現状維持)。
- 既存のサマリカード・チャートの仕様変更。
- 新規 API エンドポイントの追加(草データは RSC で直接取得)。

## 方式の選定

草グラフのデータ取得は2案を比較し、**A を採用**。

- **A. RSC で取得(採用)**: `ReportSummary` と同じく Server Component で Prisma を直クエリし、純関数で日別集計。初期描画が速く、新規 API 不要。既存パターンと一致。
- B. 新規 API + クライアント取得: 草グラフは静的(操作なし)のためクライアント化の利点が薄く、不採用。

## レポートページのレイアウト(上→下)

```
PageHeading「レポート」
  ① 草ヒートマップ            ← Issue 15(常時・最上部)
  ② ReportSummary(今日/今週/今月)
  ③ ReportCharts(円 + 棒)
  ④ EntriesView(リスト/カレンダー切替)  ← Issue 14
```

## コンポーネント設計

### Issue 14: EntriesView の再利用

- `EntriesView`(既存クライアントコンポーネント)をレポートページ④に**そのまま描画**するだけ。
- TanStack Query キー `['entries']` を `/entries` と共有するため、キャッシュは自然に共有される。
- 変更は `src/app/(app)/reports/page.tsx` のみ。

### Issue 15: 草ヒートマップ

責務を分離し、ロジックを純関数へ寄せる(`aggregate.ts` と同じ思想)。

1. **`lib/buildContributionWeeks.ts`(純関数・テスト対象の中心)**
   - 入力: `entries: { startedAt: Date; totalMs: number }[]`, `yearStart: Date`, `now: Date`
   - 処理:
     - 日別合計(`totalMs`)を `yyyy-MM-dd` キーで集計。
     - グリッド範囲 = `startOfWeek(yearStart)`(日曜)〜 `endOfWeek(now)`(土曜)。既存 `buildCalendarWeeks` と同じ**日曜始まり**規約。
     - 各日 `{ date, totalMs, level, inRange }` を生成。`inRange` = `yearStart <= date <= now`(範囲外の日はグリッド埋め用)。
   - 出力: `Week[]`(各 Week = `Day[7]`)。列=週、行=曜日。
   - `bucketLevel(totalMs): 0|1|2|3|4` を併せて定義・export。
     - `0ms → 0` / `<1h → 1` / `<2h → 2` / `<4h → 3` / `≥4h → 4`(閾値は定数化)。

2. **`components/ContributionGrid.tsx`(プレゼンテーション・テスト可能)**
   - props: `weeks: Week[]`(データのみ受け取る)。
   - 週列を横並びにし、各セルを `level` に応じた色クラスで描画。
   - `inRange === false` のセルは不可視のプレースホルダ(色なし・tooltip なし)。
   - ツールチップはネイティブ `title` 属性(例: `6/13: 2時間30分` / 記録なしの日は `6/13: 記録なし`)。クライアント JS 不要。
   - 曜日ラベル(月・水・金など)を行頭に表示(GitHub 風)。

3. **`components/ContributionHeatmap.tsx`(RSC・薄い層)**
   - `getCurrentUser()` → 未認証なら `null`。
   - `startOfYear(now)` 以降の自分の `TimeEntry` を `select { startedAt, totalMs }` で取得。
   - `buildContributionWeeks(...)` → `<ContributionGrid weeks={...} />`。
   - 取得は findMany + JS 集計(`/api/reports` と同方針)。1年分でも件数は許容範囲。

4. **`components/ContributionHeatmap.module.scss`**
   - グリッド(`display: flex` の週列 × 7行、または grid)。
   - 色はテーマ非依存。空(level 0)=半透明グレー、level 1〜4 = `#3b82f6` の濃度違い(既存カレンダー方針に合わせる)。

## データフロー

```
RSC ContributionHeatmap
  └ prisma.timeEntry.findMany({ userId, startedAt >= startOfYear(now) }, select {startedAt, totalMs})
      └ buildContributionWeeks(entries, startOfYear(now), now)   ← 純関数
          └ <ContributionGrid weeks> (presentational)
              └ 各セル: level に応じた色 + title 属性
```

タイムゾーンは既存 `sumByDay` と同様サーバーローカル時刻で日付判定(date-fns)。

## エラー・エッジケース

- 未認証: `ContributionHeatmap` は `null`(`ReportSummary` と同じ)。`Suspense` で囲む。
- エントリ 0 件: 全セル level 0(空グリッドが正しく描画される)。
- 年初(1月): グリッドの左側は範囲外日で、`inRange=false` のプレースホルダで埋まる。
- 同時刻・日跨ぎ: 日付判定は `startedAt` のローカル日付。`now` を引数注入してテストを安定化。

## テスト方針(TDD)

- `lib/__tests__/buildContributionWeeks.test.ts`(中心):
  - 週が日曜始まり7日で構成される / 列=週数が期間に一致。
  - `bucketLevel` の境界(0, 1h, 2h, 4h 直前・直後)。
  - 範囲外日が `inRange=false` になる(年初の前埋め)。
  - エントリの日別合計が正しい。
  - `now` 固定で安定。
- `components/__tests__/ContributionGrid.test.tsx`:
  - セル総数・週数。
  - level に応じたクラス付与。
  - `title` 文言(記録あり/なし)。
- RSC `ContributionHeatmap` はデータ取得のみの薄い層とし、ロジックは純関数側でカバー(既存 RSC `ReportSummary` も同様にユニットテストなし)。

## 追加/変更ファイル一覧

新規:

- `src/features/reports/lib/buildContributionWeeks.ts`
- `src/features/reports/lib/__tests__/buildContributionWeeks.test.ts`
- `src/features/reports/components/ContributionHeatmap.tsx`
- `src/features/reports/components/ContributionGrid.tsx`
- `src/features/reports/components/__tests__/ContributionGrid.test.tsx`
- `src/features/reports/components/ContributionHeatmap.module.scss`

変更:

- `src/app/(app)/reports/page.tsx`(① 草ヒートマップ と ④ EntriesView を追加、`Suspense` で囲む)
