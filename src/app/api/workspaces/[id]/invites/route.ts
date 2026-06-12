// 招待リンク発行 API(owner のみ)
import { NextResponse, type NextRequest } from 'next/server';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { canManageMembers } from '@/features/workspaces/lib/permissions';
import { CreateInviteSchema } from '@/features/workspaces/lib/schemas';

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7日間

type Params = { params: Promise<{ id: string }> };

export async function POST(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;

    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const membership = await getMembership(user.id, id);
    if (!membership || !canManageMembers(membership.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = CreateInviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', issues: parsed.error.issues },
        { status: 400 },
      );
    }

    // token は cuid の主キー(推測困難なランダム値)を URL にそのまま使う
    const invite = await prisma.workspaceInvite.create({
      data: {
        workspaceId: id,
        role: parsed.data.role,
        expiresAt: new Date(Date.now() + INVITE_TTL_MS),
      },
    });

    return NextResponse.json(
      {
        inviteUrl: `${request.nextUrl.origin}/invite/${invite.token}`,
        expiresAt: invite.expiresAt,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
