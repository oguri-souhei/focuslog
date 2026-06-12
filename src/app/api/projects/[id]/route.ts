// プロジェクト個別 API(更新・アーカイブ・削除)
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { canManageProjects } from '@/features/projects/lib/permissions';
import { UpdateProjectSchema } from '@/features/projects/lib/schemas';

// Next.js 15 では params が Promise で渡される(await が必要)
type RouteContext = { params: Promise<{ id: string }> };

/**
 * 対象プロジェクトの取得と所属確認(PATCH / DELETE で共用)
 * NOTE: マルチテナントの定石として、所属していないワークスペースのリソースには
 * 403 ではなく 404 を返して存在自体を隠す(ID 総当たりによるリソース探索を防ぐ)
 */
async function findProjectForUser(userId: string, projectId: string) {
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!project) return null;

  const membership = await getMembership(userId, project.workspaceId);
  if (!membership) return null;

  return { project, membership };
}

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = UpdateProjectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const found = await findProjectForUser(user.id, id);
  if (!found) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!canManageProjects(found.membership.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // archived フラグを archivedAt の set/null に変換(アーカイブ/復元)
  const { archived, ...fields } = parsed.data;
  const project = await prisma.project.update({
    where: { id },
    data: {
      ...fields,
      ...(archived === undefined ? {} : { archivedAt: archived ? new Date() : null }),
    },
  });

  return NextResponse.json({ project });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const found = await findProjectForUser(user.id, id);
  if (!found) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // 削除は破壊的操作のため owner のみ許可
  if (found.membership.role !== 'owner') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // TimeEntry.projectId は onDelete: SetNull のため、関連エントリは紐付け解除されて残る
  await prisma.project.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
