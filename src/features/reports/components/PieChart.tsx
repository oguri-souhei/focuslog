// プロジェクト別 円グラフ(Chart.js)
'use client';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

export function PieChart() {
  // TODO: 実データに置き換える(props で受け取る or useQuery で取得)
  const data = {
    labels: ['学習', '業務', '副業'],
    datasets: [
      {
        label: '時間(分)',
        data: [300, 180, 120],
        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b'],
      },
    ],
  };

  return (
    <div style={{ maxWidth: 400 }}>
      <h3>プロジェクト別</h3>
      <Pie data={data} />
    </div>
  );
}
