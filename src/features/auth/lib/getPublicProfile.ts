// 公開プロフィール取得(ISR ページ用)
import { cache } from 'react';
import { prisma } from '@/shared/lib/prisma';
import { computeStreak, sumTotalMs } from '@/features/auth/lib/publicStats';

export type ProjectBreakdownItem = {
  name: string;
  color: string;
  totalMs: number;
};

export type PublicProfileData = {
  handle: string;
  name: string;
  avatarUrl: string | null;
  // 当月の合計時間
  monthlyTotalMs: number;
  // 連続記録日数
  streak: number;
  // 当月のプロジェクト別内訳(上位5件)
  projectBreakdown: ProjectBreakdownItem[];
};

// NOTE: React の cache() で同一リクエスト内のクエリを重複排除している。
// この関数は generateMetadata とページ本体の両方から呼ばれるため、
// 素のままだと同じ集計クエリが 1 レンダリングで 2 回走る。
// fetch() と違い Prisma は自動 dedupe されないので cache() を明示する。
export const getPublicProfile = cache(async (handle: string): Promise<PublicProfileData | null> => {
  // publicHandle で取得し、isPublic: true のプロフィールのみ公開する
  const profile = await prisma.userProfile.findUnique({
    where: { publicHandle: handle, isPublic: true },
    include: { user: { select: { id: true, name: true } } },
  });
  if (!profile) return null;

  const now = new Date();
  // 当月の開始(UTC 基準。日付の扱いは publicStats.ts の NOTE を参照)
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  // 当月のエントリ(合計時間とプロジェクト別内訳に使用)
  const monthlyEntries = await prisma.timeEntry.findMany({
    where: { userId: profile.userId, startedAt: { gte: monthStart } },
    select: {
      totalMs: true,
      project: { select: { id: true, name: true, color: true } },
    },
  });

  // ストリーク用の記録日。全件取得を避け、直近1年分に絞る
  const yearAgo = new Date(now.getTime() - 366 * 24 * 60 * 60 * 1000);
  const recentEntries = await prisma.timeEntry.findMany({
    where: { userId: profile.userId, startedAt: { gte: yearAgo } },
    select: { startedAt: true },
  });

  // プロジェクト別に totalMs を集計(プロジェクト未設定は「未分類」にまとめる)
  const byProject = new Map<string, ProjectBreakdownItem>();
  for (const entry of monthlyEntries) {
    const key = entry.project?.id ?? 'none';
    const current = byProject.get(key);
    if (current) {
      current.totalMs += entry.totalMs;
    } else {
      byProject.set(key, {
        name: entry.project?.name ?? '未分類',
        color: entry.project?.color ?? '#9e9e9e',
        totalMs: entry.totalMs,
      });
    }
  }
  const projectBreakdown = [...byProject.values()]
    .sort((a, b) => b.totalMs - a.totalMs)
    .slice(0, 5);

  return {
    handle,
    name: profile.user.name,
    avatarUrl: profile.avatarUrl,
    monthlyTotalMs: sumTotalMs(monthlyEntries),
    streak: computeStreak(
      recentEntries.map((entry) => entry.startedAt),
      now,
    ),
    projectBreakdown,
  };
});
