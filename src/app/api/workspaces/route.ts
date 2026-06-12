// ワークスペース作成 API
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { CreateWorkspaceSchema } from '@/features/workspaces/lib/schemas';

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await request.json();
    const parsed = CreateWorkspaceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', issues: parsed.error.issues },
        { status: 400 },
      );
    }

    // NOTE: Workspace と owner メンバーシップは必ずセットで存在すべき不変条件なので、
    // $transaction で原子的に作成する(片方だけ作られた中途半端な状態を防ぐ)。
    // signup の「ユーザー + 個人用ワークスペース」作成と同じパターン。
    const workspace = await prisma.$transaction(async (tx) => {
      const w = await tx.workspace.create({
        data: { name: parsed.data.name, ownerId: user.id },
      });

      await tx.workspaceMember.create({
        data: { workspaceId: w.id, userId: user.id, role: 'owner' },
      });

      return w;
    });

    return NextResponse.json({ workspace }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
