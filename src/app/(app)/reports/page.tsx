// レポート(RSC で集計 + Chart は dynamic で遅延ロード)
import { Suspense } from 'react';
import { Box } from '@mui/material';
import { ContributionHeatmap } from '@/features/reports/components/ContributionHeatmap';
import { ReportSummary } from '@/features/reports/components/ReportSummary';
import { ReportCharts } from '@/features/reports/components/ReportCharts';
import { EntriesView } from '@/features/entries/components/EntriesView';
import { PageHeading } from '@/shared/components/PageHeading';

export const metadata = { title: 'レポート' };

export default function ReportsPage() {
  return (
    <div>
      <PageHeading title="レポート" />

      {/* 草ヒートマップ(Issue 15: 常時・最上部)。RSC のため Suspense で囲む */}
      <Suspense fallback={<div>読み込み中...</div>}>
        <ContributionHeatmap />
      </Suspense>

      {/* サマリは RSC で即取得 */}
      <Suspense fallback={<div>読み込み中...</div>}>
        <ReportSummary />
      </Suspense>

      {/* Chart は dynamic import で Bundle を分離 */}
      <ReportCharts />

      {/* リスト/カレンダー(Issue 14: 履歴と共通の EntriesView を再利用) */}
      <Box sx={{ mt: 3 }}>
        <EntriesView />
      </Box>
    </div>
  );
}
