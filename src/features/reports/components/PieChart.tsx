// プロジェクト別 円グラフ(Chart.js)
'use client';

import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Pie } from 'react-chartjs-2';
import { Card, CardContent, Typography, useTheme } from '@mui/material';

ChartJS.register(ArcElement, Tooltip, Legend);

type PieChartProps = {
  labels: string[];
  data: number[];
  colors: string[];
};

export function PieChart({ labels, data, colors }: PieChartProps) {
  const theme = useTheme();

  const chartData = {
    labels,
    datasets: [
      {
        label: '時間(分)',
        data,
        backgroundColor: colors,
        borderColor: theme.palette.background.paper,
        borderWidth: 2,
      },
    ],
  };

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" sx={{ mb: 2 }}>
          プロジェクト別
        </Typography>
        <div style={{ maxWidth: 320, margin: '0 auto' }}>
          <Pie
            data={chartData}
            options={{
              plugins: {
                legend: {
                  position: 'bottom',
                  labels: { color: theme.palette.text.secondary, padding: 16 },
                },
              },
            }}
          />
        </div>
      </CardContent>
    </Card>
  );
}
