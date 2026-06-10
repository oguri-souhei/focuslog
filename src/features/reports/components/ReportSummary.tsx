// レポートサマリ(RSC で集計)
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import { Grid, Card, CardContent, Typography } from '@mui/material';

export async function ReportSummary() {
  const user = await getCurrentUser();
  if (!user) return null;

  // TODO: 今日/今週/今月の合計時間を集計
  // ヒント: prisma.timeEntry.aggregate({ where, _sum: { totalMs: true } })
  const totalAgg = await prisma.timeEntry.aggregate({
    where: { userId: user.id },
    _sum: { totalMs: true },
  });
  const total = totalAgg._sum.totalMs ?? 0;

  return (
    <Grid container spacing={2} sx={{ mb: 4 }}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="body2" color="text.secondary">
              累計
            </Typography>
            <Typography variant="h4">{formatDuration(total)}</Typography>
          </CardContent>
        </Card>
      </Grid>
      {/* TODO: 今週、今月のカードを追加 */}
    </Grid>
  );
}
