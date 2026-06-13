// 草(コントリビューション)ヒートマップ(RSC で今年の日別合計を集計)。
// データ取得だけの薄い層にし、グリッド構築ロジックは buildContributionWeeks(純関数)へ寄せる。
import { format, startOfYear } from 'date-fns';
import { Box, Typography } from '@mui/material';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { buildContributionWeeks } from '@/features/reports/lib/buildContributionWeeks';
import { ContributionGrid } from './ContributionGrid';

export async function ContributionHeatmap() {
  const user = await getCurrentUser();
  if (!user) return null;

  const now = new Date();
  const yearStart = startOfYear(now);

  // 今年のエントリを日別集計するため startedAt/totalMs だけ取得。
  // /api/reports と同様 findMany + JS 集計(1年分でも件数は許容範囲)。
  const entries = await prisma.timeEntry.findMany({
    where: { userId: user.id, startedAt: { gte: yearStart } },
    select: { startedAt: true, totalMs: true },
  });

  const weeks = buildContributionWeeks(entries, yearStart, now);

  return (
    <Box sx={{ mb: 3 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ display: 'block', mb: 1, fontWeight: 600, letterSpacing: '0.04em' }}
      >
        {format(now, 'yyyy')}年のアクティビティ
      </Typography>
      <ContributionGrid weeks={weeks} />
    </Box>
  );
}
