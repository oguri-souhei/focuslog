// 現在のユーザーを取得(Server Component / Route Handler 用)
import { cookies } from 'next/headers';
import { verifyAccessToken } from '@/features/auth/lib/jwt';
import { prisma } from '@/shared/lib/prisma';

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token')?.value;
  if (!token) return null;

  const payload = await verifyAccessToken(token);
  if (!payload) return null;

  // TODO: パフォーマンス: 頻繁にアクセスする場合は User をキャッシュ(unstable_cache 等)
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, name: true, systemRole: true },
  });
  return user;
}
