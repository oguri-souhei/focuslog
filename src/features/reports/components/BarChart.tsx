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

type BarChartProps = {
  labels: string[];
  data: number[];
};

export function BarChart({ labels, data }: BarChartProps) {
  const chartData = {
    labels,
    datasets: [
      {
        label: '時間(分)',
        data,
        backgroundColor: '#3b82f6',
      },
    ],
  };

  return (
    <div style={{ maxWidth: 600 }}>
      <h3>日別</h3>
      <Bar data={chartData} />
    </div>
  );
}
