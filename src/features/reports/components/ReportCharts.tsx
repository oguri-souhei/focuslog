// チャート群(next/dynamic で遅延ロード、ssr: false で Hydration mismatch を回避)
// プレゼンポイント: 初期バンドルから Chart.js を分離 → bundle-analyzer で Before/After 比較
'use client';

import dynamic from 'next/dynamic';
import { Skeleton, Stack } from '@mui/material';

// Chart.js を別チャンクに分離
const PieChart = dynamic(() => import('./PieChart').then((m) => m.PieChart), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" height={300} />,
});

const BarChart = dynamic(() => import('./BarChart').then((m) => m.BarChart), {
  ssr: false,
  loading: () => <Skeleton variant="rectangular" height={300} />,
});

export function ReportCharts() {
  // TODO: API or RSC から集計データを props で渡す or queryClient.fetchQuery で取得
  return (
    <Stack spacing={3}>
      <PieChart />
      <BarChart />
    </Stack>
  );
}
