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
import { Card, CardContent, Typography, useTheme } from '@mui/material';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

type BarChartProps = {
  labels: string[];
  data: number[];
};

export function BarChart({ labels, data }: BarChartProps) {
  const theme = useTheme();

  const chartData = {
    labels,
    datasets: [
      {
        label: '時間(分)',
        data,
        backgroundColor: theme.palette.primary.main,
        borderRadius: 6,
        maxBarThickness: 44,
      },
    ],
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>
          日別
        </Typography>
        <Bar
          data={chartData}
          options={{
            plugins: { legend: { display: false } },
            scales: {
              x: {
                ticks: { color: theme.palette.text.secondary },
                grid: { display: false },
              },
              y: {
                beginAtZero: true,
                ticks: { color: theme.palette.text.secondary },
                grid: { color: theme.palette.divider },
              },
            },
          }}
        />
      </CardContent>
    </Card>
  );
}
