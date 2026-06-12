// レポートサマリ(RSC で集計)
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getPeriodRange, type ReportPeriod } from '@/features/reports/lib/aggregate';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import { Grid, Card, CardContent, Typography } from '@mui/material';

// NOTE: 合計は DB 側の SUM(prisma.aggregate)で計算する。
// 全行をアプリに転送して JS で合算する方式と違い、転送量がほぼゼロで
// エントリ数が増えてもスケールする(期間条件は aggregate.ts を再利用)
async function sumTotalMs(userId: string, period: ReportPeriod, now: Date): Promise<number> {
  const { from, to } = getPeriodRange(period, now);
  const agg = await prisma.timeEntry.aggregate({
    where: { userId, startedAt: { gte: from, lte: to } },
    _sum: { totalMs: true },
  });
  return agg._sum.totalMs ?? 0;
}

export async function ReportSummary() {
  const user = await getCurrentUser();
  if (!user) return null;

  // 今日 / 今週 / 今月を並列で集計
  const now = new Date();
  const [todayMs, weekMs, monthMs] = await Promise.all([
    sumTotalMs(user.id, 'today', now),
    sumTotalMs(user.id, 'week', now),
    sumTotalMs(user.id, 'month', now),
  ]);

  const cards = [
    { label: '今日', totalMs: todayMs },
    { label: '今週', totalMs: weekMs },
    { label: '今月', totalMs: monthMs },
  ];

  return (
    <Grid container spacing={2} sx={{ mb: 4 }}>
      {cards.map((card) => (
        <Grid item xs={12} md={4} key={card.label}>
          <Card>
            <CardContent>
              <Typography variant="body2" color="text.secondary">
                {card.label}
              </Typography>
              <Typography variant="h4">{formatDuration(card.totalMs)}</Typography>
            </CardContent>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
}
