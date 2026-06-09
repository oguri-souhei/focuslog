// エントリ CRUD API
import { NextResponse, type NextRequest } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { CreateTimeEntrySchema } from '@/features/entries/lib/schemas';

export async function GET(_request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // TODO: クエリパラメータでフィルタリング(workspaceId, projectId, 期間)
  // TODO: ページネーション(cursor or offset)
  const entries = await prisma.timeEntry.findMany({
    where: { userId: user.id },
    orderBy: { startedAt: 'desc' },
    take: 50,
    include: { project: true, tags: { include: { tag: true } } },
  });

  return NextResponse.json({ entries });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = CreateTimeEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', issues: parsed.error.issues }, { status: 400 });
  }

  // TODO: workspace 所属チェック(workspaceId が user.memberships に含まれるか)
  // TODO: プロジェクト所属チェック(projectId が workspace.projects に含まれるか)
  const entry = await prisma.timeEntry.create({
    data: {
      ...parsed.data,
      userId: user.id,
    },
  });

  return NextResponse.json({ entry }, { status: 201 });
}
