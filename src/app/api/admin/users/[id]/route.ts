// 管理 API: ユーザーの停止/復元(admin のみ)
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { AdminUserActionSchema } from '@/features/admin/lib/schemas';

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const me = await getCurrentUser();
  if (!me) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (me.systemRole !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = await request.json();
  const parsed = AdminUserActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const { id } = await params;
  // UI 側でも自分の停止ボタンは無効化しているが、API 側でも必ず弾く(多層防御)。
  // admin が全員自分を停止すると誰も復元できなくなるため
  if (parsed.data.action === 'suspend' && id === me.id) {
    return NextResponse.json({ error: 'Cannot suspend yourself' }, { status: 400 });
  }

  const target = await prisma.user.findUnique({ where: { id }, select: { id: true } });
  if (!target) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // NOTE: 物理削除ではなく suspendedAt による論理停止を採用。
  // 誤操作からの復元が可能で、TimeEntry 等の関連データも保全されるため監査・調査に耐える。
  // 退会(本人都合の削除)とは別の運用操作として区別している
  const user = await prisma.user.update({
    where: { id },
    data: { suspendedAt: parsed.data.action === 'suspend' ? new Date() : null },
    select: { id: true, suspendedAt: true },
  });

  return NextResponse.json({ user });
}
