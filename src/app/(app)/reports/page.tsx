// レポート(RSC で集計 + Chart は dynamic で遅延ロード)
import { Suspense } from 'react';
import { ReportSummary } from '@/features/reports/components/ReportSummary';
import { ReportCharts } from '@/features/reports/components/ReportCharts';
import { PageHeading } from '@/shared/components/PageHeading';

export const metadata = { title: 'レポート' };

export default function ReportsPage() {
  return (
    <div>
      <PageHeading title="レポート" />
      {/* サマリは RSC で即取得 */}
      <Suspense fallback={<div>読み込み中...</div>}>
        <ReportSummary />
      </Suspense>

      {/* Chart は dynamic import で Bundle を分離 */}
      <ReportCharts />
    </div>
  );
}
