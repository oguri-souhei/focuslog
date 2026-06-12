// エントリ CRUD API
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { CreateTimeEntrySchema, EntriesQuerySchema } from '@/features/entries/lib/schemas';

// 1ページあたりの件数(+1 件多く取って次ページの有無を判定する)
const PAGE_SIZE = 20;

export async function GET(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const parsed = EntriesQuerySchema.safeParse({
    workspaceId: searchParams.get('workspaceId') ?? undefined,
    projectId: searchParams.get('projectId') ?? undefined,
    from: searchParams.get('from') ?? undefined,
    to: searchParams.get('to') ?? undefined,
    cursor: searchParams.get('cursor') ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid query', issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const { workspaceId, projectId, from, to, cursor } = parsed.data;

  // workspaceId 指定時は所属チェック(他人のワークスペースの覗き見を防ぐ)
  if (workspaceId) {
    const membership = await getMembership(user.id, workspaceId);
    if (!membership) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
  }

  // NOTE: offset でなく cursor ベースのページネーションを採用。
  // タイムエントリは「先頭(最新)への追記」が頻繁な時系列データなので、
  // offset だとページ送りの間に新規追加があると行がズレて重複/欠落が起きる。
  // cursor(最後に返した行の id)を起点にすれば追記の影響を受けない。
  // startedAt が同時刻のときも順序が一意になるよう id を第2ソートキーにしている。
  const entries = await prisma.timeEntry.findMany({
    where: {
      userId: user.id,
      ...(workspaceId ? { workspaceId } : {}),
      ...(projectId ? { projectId } : {}),
      ...(from || to
        ? {
            startedAt: {
              ...(from ? { gte: new Date(from) } : {}),
              ...(to ? { lte: new Date(to) } : {}),
            },
          }
        : {}),
    },
    orderBy: [{ startedAt: 'desc' }, { id: 'desc' }],
    take: PAGE_SIZE + 1,
    // cursor 行自体は前ページで返却済みなので skip: 1 で除外する
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: { project: true, tags: { include: { tag: true } } },
  });

  // PAGE_SIZE + 1 件取れたら次ページあり。最後に返した行の id を次の cursor にする
  const hasNextPage = entries.length > PAGE_SIZE;
  const page = hasNextPage ? entries.slice(0, PAGE_SIZE) : entries;
  const nextCursor = hasNextPage ? (page[page.length - 1]?.id ?? null) : null;

  return NextResponse.json({ entries: page, nextCursor });
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const parsed = CreateTimeEntrySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  // ワークスペース所属チェック(非所属のワークスペースへの書き込みは 403)
  const membership = await getMembership(user.id, parsed.data.workspaceId);
  if (!membership) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  // projectId 指定時は、そのプロジェクトが同じワークスペースに属するか確認
  if (parsed.data.projectId) {
    const project = await prisma.project.findUnique({
      where: { id: parsed.data.projectId },
      select: { workspaceId: true },
    });
    if (!project || project.workspaceId !== parsed.data.workspaceId) {
      return NextResponse.json(
        { error: 'Project does not belong to the workspace' },
        { status: 400 },
      );
    }
  }

  const entry = await prisma.timeEntry.create({
    data: {
      ...parsed.data,
      userId: user.id,
    },
  });

  return NextResponse.json({ entry }, { status: 201 });
}
