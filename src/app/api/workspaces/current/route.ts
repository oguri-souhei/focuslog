import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';

export async function GET(_request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // 自分が所属する最初のワークスペースを返す
  // 個人ユーザーは必ず1つの「個人用」ワークスペースを持つ
  const membership = await prisma.workspaceMember.findFirst({
    where: { userId: user.id },
    include: { workspace: true },
    orderBy: { joinedAt: 'asc' },
  });
  if (!membership) {
    return NextResponse.json({ error: 'No workspace' }, { status: 404 });
  }

  return NextResponse.json({
    workspace: {
      id: membership.workspace.id,
      name: membership.workspace.name,
      role: membership.role,
    },
  });
}
