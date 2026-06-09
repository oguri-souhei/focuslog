// ワークスペースのメンバーシップ取得
import { prisma } from '@/shared/lib/prisma';

export async function getMembership(userId: string, workspaceId: string) {
  return prisma.workspaceMember.findUnique({
    where: { workspaceId_userId: { workspaceId, userId } },
  });
}
