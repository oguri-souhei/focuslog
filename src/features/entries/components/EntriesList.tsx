// エントリ履歴一覧(RSC で初回データ取得)
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import { Card, CardContent, Typography, Stack } from '@mui/material';

export async function EntriesList() {
  const user = await getCurrentUser();
  if (!user) return null;

  const entries = await prisma.timeEntry.findMany({
    where: { userId: user.id },
    orderBy: { startedAt: 'desc' },
    take: 30,
    include: { project: true },
  });

  // TODO: 日別グルーピング(date-fns の startOfDay でキーを作る)
  // TODO: ページネーション or 無限スクロール
  return (
    <Stack spacing={1}>
      {entries.length === 0 && <Typography>エントリがありません</Typography>}
      {entries.map((entry) => (
        <Card key={entry.id}>
          <CardContent>
            <Typography variant="h6">{entry.description ?? '(無題)'}</Typography>
            <Typography variant="body2" color="text.secondary">
              {entry.project?.name ?? '未分類'} ・ {formatDuration(entry.totalMs)}
            </Typography>
          </CardContent>
        </Card>
      ))}
    </Stack>
  );
}
