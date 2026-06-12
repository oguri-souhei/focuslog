// プロジェクト別 円グラフ(Chart.js)
'use client';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

type PieChartProps = {
  labels: string[];
  data: number[];
  colors: string[];
};

export function PieChart({ labels, data, colors }: PieChartProps) {
  const chartData = {
    labels,
    datasets: [
      {
        label: '時間(分)',
        data,
        backgroundColor: colors,
      },
    ],
  };

  return (
    <div style={{ maxWidth: 400 }}>
      <h3>プロジェクト別</h3>
      <Pie data={chartData} />
    </div>
  );
}
