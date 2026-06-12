// レポート集計 API(自分の TimeEntry を集計して返す)
import { NextResponse } from 'next/server';
import { startOfDay, subDays } from 'date-fns';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import {
  getPeriodRange,
  sumByProject,
  sumByDay,
  type ReportPeriod,
} from '@/features/reports/lib/aggregate';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const now = new Date();
  // 取得範囲は「直近30日」と「今月初め」の早い方
  // (31日ある月の月末は月初が30日より前になり、monthMs が欠けるため)
  const last30From = startOfDay(subDays(now, 29));
  const monthFrom = getPeriodRange('month', now).from;
  const from = monthFrom < last30From ? monthFrom : last30From;

  // 1クエリで取得し、円グラフ・棒グラフ・期間合計の集計に使い回す
  const entries = await prisma.timeEntry.findMany({
    where: { userId: user.id, startedAt: { gte: from } },
    include: { project: { select: { name: true, color: true } } },
  });

  const byProject = sumByProject(
    entries.map((entry) => ({
      totalMs: entry.totalMs,
      projectName: entry.project?.name ?? null,
      projectColor: entry.project?.color ?? null,
    })),
  );

  const daily = sumByDay(
    entries.map((entry) => ({ startedAt: entry.startedAt, totalMs: entry.totalMs })),
    7,
    now,
  );

  const sumInPeriod = (period: ReportPeriod) => {
    const range = getPeriodRange(period, now);
    return entries
      .filter((entry) => entry.startedAt >= range.from && entry.startedAt <= range.to)
      .reduce((sum, entry) => sum + entry.totalMs, 0);
  };

  return NextResponse.json({
    byProject,
    daily,
    totals: {
      todayMs: sumInPeriod('today'),
      weekMs: sumInPeriod('week'),
      monthMs: sumInPeriod('month'),
    },
  });
}
