// メンバーのロール変更・削除 API(owner のみ操作可能)
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { canManageMembers } from '@/features/workspaces/lib/permissions';
import { UpdateMemberRoleSchema } from '@/features/workspaces/lib/schemas';

type Params = { params: Promise<{ id: string; userId: string }> };

// 操作者(owner)と対象メンバーの検証。問題があればエラーレスポンスを返す
async function authorize(workspaceId: string, targetUserId: string) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  const membership = await getMembership(user.id, workspaceId);
  if (!membership || !canManageMembers(membership.role)) {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  }

  const target = await getMembership(targetUserId, workspaceId);
  if (!target) {
    return { error: NextResponse.json({ error: 'Member not found' }, { status: 404 }) };
  }

  // owner 自身(= owner ロールのメンバー)の変更・削除は不可。
  // owner が居なくなるとワークスペースを管理できる人がいなくなるため
  if (target.role === 'owner') {
    return {
      error: NextResponse.json(
        { error: 'オーナーのロール変更・削除はできません' },
        { status: 400 },
      ),
    };
  }

  return { error: null };
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id, userId } = await params;

    const { error } = await authorize(id, userId);
    if (error) return error;

    const body = await request.json();
    const parsed = UpdateMemberRoleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', issues: parsed.error.issues },
        { status: 400 },
      );
    }

    const member = await prisma.workspaceMember.update({
      where: { workspaceId_userId: { workspaceId: id, userId } },
      data: { role: parsed.data.role },
    });

    return NextResponse.json({ member });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id, userId } = await params;

    const { error } = await authorize(id, userId);
    if (error) return error;

    await prisma.workspaceMember.delete({
      where: { workspaceId_userId: { workspaceId: id, userId } },
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
