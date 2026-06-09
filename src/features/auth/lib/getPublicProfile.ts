// 公開プロフィール取得(ISR ページ用)
import { prisma } from '@/shared/lib/prisma';

export async function getPublicProfile(handle: string) {
  // TODO: handle で UserProfile を取得し、isPublic: true のみ返す
  // TODO: 月間/年間の合計時間、ストリーク等を集計
  const profile = await prisma.userProfile.findUnique({
    where: { publicHandle: handle, isPublic: true },
    include: { user: { select: { id: true, name: true } } },
  });
  if (!profile) return null;

  // TODO: 統計集計(月別合計、ジャンル別比率、連続日数)を返す
  return {
    handle,
    name: profile.user.name,
    avatarUrl: profile.avatarUrl,
    totalMs: 0, // TODO: 集計
    streak: 0, // TODO: 集計
  };
}
