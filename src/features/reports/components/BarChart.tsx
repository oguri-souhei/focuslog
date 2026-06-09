// 日別 棒グラフ(Chart.js)
'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

export function BarChart() {
  // TODO: 実データに置き換える(直近7日分等)
  const data = {
    labels: ['月', '火', '水', '木', '金', '土', '日'],
    datasets: [
      {
        label: '時間(分)',
        data: [120, 90, 150, 60, 180, 30, 0],
        backgroundColor: '#3b82f6',
      },
    ],
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h3>日別</h3>
      <Bar data={data} />
    </div>
  );
}
