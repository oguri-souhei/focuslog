// チャート群(next/dynamic で遅延ロード、ssr: false で Hydration mismatch を回避)
'use client';

import dynamic from 'next/dynamic';
import { Alert, Skeleton, Stack } from '@mui/material';
import { useReportData } from '@/features/reports/hooks/useReportData';

// NOTE: Chart.js + react-chartjs-2 は重い依存なので next/dynamic + ssr: false で
// 初期バンドルから別チャンクに分離。サマリカード(RSC)を先に表示し、
// チャートは後から遅延ロードする(bundle-analyzer で Before/After を比較できる)
const PieChart = dynamic(() => import('./PieChart').then((m) => m.PieChart), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" height={300} />,
});

const BarChart = dynamic(() => import('./BarChart').then((m) => m.BarChart), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" height={300} />,
});

// 表示用にミリ秒 → 分へ変換(集計 API はミリ秒で統一)
const toMinutes = (msList: number[]) => msList.map((ms) => Math.round(ms / 60000));

export function ReportCharts() {
  const { data, isPending, isError } = useReportData();

  if (isPending) {
    return (
      <Stack spacing={3}>
        <Skeleton variant="rectangular" height={300} />
        <Skeleton variant="rectangular" height={300} />
      </Stack>
    );
  }

  if (isError) {
    return <Alert severity="error">レポートの取得に失敗しました</Alert>;
  }

  return (
    <Stack spacing={3}>
      <PieChart
        labels={data.byProject.labels}
        data={toMinutes(data.byProject.data)}
        colors={data.byProject.colors}
      />
      <BarChart labels={data.daily.labels} data={toMinutes(data.daily.data)} />
    </Stack>
  );
}
