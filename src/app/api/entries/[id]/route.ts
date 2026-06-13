// エントリ個別 API(時刻の編集)
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { UpdateTimeEntrySchema } from '@/features/entries/lib/schemas';

// Next.js 15 では params が Promise で渡される(await が必要)
type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const parsed = UpdateTimeEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  // 自分のエントリ以外は存在を隠して 404(projects/[id] と同じくリソース探索を防ぐ)
  const entry = await prisma.timeEntry.findUnique({ where: { id } });
  if (!entry || entry.userId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  // ワークスペース所属チェック(脱退済みなら 404 で存在を隠す)+ ロール検証(viewer は編集不可)
  const membership = await getMembership(user.id, entry.workspaceId);
  if (!membership) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (membership.role === 'viewer') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // 実行中(stoppedAt が null)のエントリはタイマーが管理中のため編集不可
  if (!entry.stoppedAt) {
    return NextResponse.json({ error: 'Cannot edit a running entry' }, { status: 400 });
  }

  const { projectId, description } = parsed.data;
  const startedAt = new Date(parsed.data.startedAt);
  const stoppedAt = new Date(parsed.data.stoppedAt);

  // projectId 指定時は同じワークスペースのプロジェクトかを検証(他 WS のプロジェクトへの付け替えを防ぐ)
  if (projectId) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, workspaceId: entry.workspaceId },
      select: { id: true },
    });
    if (!project) {
      return NextResponse.json({ error: 'Invalid project' }, { status: 400 });
    }
  }

  // totalMs は編集後の時刻から再計算する
  // (タイマー停止時も startedAt = stoppedAt - totalMs で保存されるため整合する)
  const updated = await prisma.timeEntry.update({
    where: { id },
    data: {
      startedAt,
      stoppedAt,
      totalMs: stoppedAt.getTime() - startedAt.getTime(),
      // projectId / description は任意。省略時(undefined)は更新しない
      ...(projectId !== undefined ? { projectId } : {}),
      ...(description !== undefined ? { description } : {}),
    },
  });

  return NextResponse.json({ entry: updated });
}
