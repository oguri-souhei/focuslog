// Obsidian 連携設定 API(取得・保存)
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { canManageProjects } from '@/features/projects/lib/permissions';
import { UpdateObsidianConfigSchema } from '@/features/obsidian/lib/schemas';

// 設定 + ワークスペースのプロジェクト(マッピング表示用)をまとめて返す
async function loadConfigAndProjects(userId: string, workspaceId: string) {
  const [config, projects] = await Promise.all([
    prisma.obsidianConfig.findUnique({
      where: { userId_workspaceId: { userId, workspaceId } },
      select: { vaultPath: true, dailyNoteFolder: true, dateFormat: true },
    }),
    prisma.project.findMany({
      where: { workspaceId, archivedAt: null },
      select: { id: true, name: true, obsidianKey: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);
  return { config, projects };
}

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const workspaceId = request.nextUrl.searchParams.get('workspaceId');
  if (!workspaceId) {
    return NextResponse.json({ error: 'workspaceId is required' }, { status: 400 });
  }

  const membership = await getMembership(user.id, workspaceId);
  if (!membership) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  return NextResponse.json(await loadConfigAndProjects(user.id, workspaceId));
}

export async function PUT(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const parsed = UpdateObsidianConfigSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const { workspaceId, vaultPath, dailyNoteFolder, dateFormat, mappings } = parsed.data;

  // 共有リソース(Project.obsidianKey)を更新するため editor 以上を要求する
  const membership = await getMembership(user.id, workspaceId);
  if (!membership || !canManageProjects(membership.role)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // マッピング対象のプロジェクトが全てこのワークスペースに属するか確認
  if (mappings.length > 0) {
    const owned = await prisma.project.findMany({
      where: { workspaceId, id: { in: mappings.map((m) => m.projectId) } },
      select: { id: true },
    });
    if (owned.length !== mappings.length) {
      return NextResponse.json(
        { error: 'Some projects do not belong to the workspace' },
        { status: 400 },
      );
    }
  }

  // 設定の upsert と各プロジェクトの obsidianKey 更新を 1 トランザクションで反映する
  await prisma.$transaction([
    prisma.obsidianConfig.upsert({
      where: { userId_workspaceId: { userId: user.id, workspaceId } },
      create: { userId: user.id, workspaceId, vaultPath, dailyNoteFolder, dateFormat },
      update: { vaultPath, dailyNoteFolder, dateFormat },
    }),
    ...mappings.map((m) =>
      prisma.project.update({
        where: { id: m.projectId },
        // 空文字は「連携しない」= null に正規化する
        data: { obsidianKey: m.obsidianKey === '' ? null : m.obsidianKey },
      }),
    ),
  ]);

  return NextResponse.json(await loadConfigAndProjects(user.id, workspaceId));
}
