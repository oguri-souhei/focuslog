// プロジェクト CRUD API
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { canManageProjects } from '@/features/projects/lib/permissions';
import { CreateProjectSchema } from '@/features/projects/lib/schemas';

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const workspaceId = request.nextUrl.searchParams.get('workspaceId');
  const includeArchived = request.nextUrl.searchParams.get('includeArchived') === 'true';

  // workspaceId 指定時はそのワークスペースへの所属を確認してから絞り込む
  if (workspaceId) {
    const membership = await getMembership(user.id, workspaceId);
    if (!membership) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  const projects = await prisma.project.findMany({
    where: {
      // 未指定時は自分が所属する全ワークスペースのプロジェクトを返す
      ...(workspaceId
        ? { workspaceId }
        : { workspace: { members: { some: { userId: user.id } } } }),
      // includeArchived=true のときだけアーカイブ済みも含める
      ...(includeArchived ? {} : { archivedAt: null }),
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ projects });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const parsed = CreateProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  // ワークスペース所属チェック + editor 以上のロール検証(viewer は作成不可)
  const membership = await getMembership(user.id, parsed.data.workspaceId);
  if (!membership || !canManageProjects(membership.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const project = await prisma.project.create({ data: parsed.data });
  return NextResponse.json({ project }, { status: 201 });
}
