// 現在のユーザーを取得(Server Component / Route Handler 用)
import { cache } from 'react';
import { cookies } from 'next/headers';
import { verifyAccessToken } from '@/features/auth/lib/jwt';
import { prisma } from '@/shared/lib/prisma';

/**
 * NOTE: React の cache() によるリクエストスコープのメモ化
 * layout と page など同一リクエスト内で複数回呼ばれても DB アクセスは 1 回で済む。
 * unstable_cache はリクエストを跨いでキャッシュが共有されるため、Cookie に
 * 依存する認証情報には不適(別ユーザーに結果が漏れるリスク)。cache() は
 * リクエスト毎に破棄されるので安全にメモ化できる。
 */
export const getCurrentUser = cache(async () => {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;
  if (!token) return null;

  const payload = await verifyAccessToken(token);
  if (!payload) return null;

  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, systemRole: true, suspendedAt: true },
  });
  // 停止中(suspendedAt あり)のユーザーはトークンが有効でも即時遮断する
  if (!user || user.suspendedAt) return null;

  return { id: user.id, email: user.email, name: user.name, systemRole: user.systemRole };
});
