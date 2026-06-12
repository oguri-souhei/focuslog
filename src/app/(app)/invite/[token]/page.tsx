// 招待リンク受諾ページ(RSC)
// NOTE: 未ログインで招待 URL を踏んだ場合の導線が面接で語れるポイント。
// middleware が /login?from=/invite/<token> へリダイレクト → ログイン成功後に
// LoginForm が from へ push で戻す → この RSC が受諾処理を実行する。
// 「招待 URL を共有するだけで未登録ユーザーも自然に合流できる」流れを
// middleware のガードと from パラメータの組み合わせだけで実現している。
import { redirect } from 'next/navigation';
import { Alert } from '@mui/material';
import { prisma } from '@/shared/lib/prisma';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';

export const metadata = { title: 'ワークスペースへの招待' };

type Props = { params: Promise<{ token: string }> };

export default async function InvitePage({ params }: Props) {
  const { token } = await params;

  // middleware 保護下なので通常は必ずログイン済みだが、念のためガード
  const user = await getCurrentUser();
  if (!user) redirect(`/login?from=/invite/${token}`);

  const invite = await prisma.workspaceInvite.findUnique({ where: { token } });
  if (!invite || invite.expiresAt < new Date()) {
    return (
      <Alert severity="error">
        招待リンクが無効か、有効期限が切れています。ワークスペースのオーナーに再発行を依頼してください。
      </Alert>
    );
  }

  // 既にメンバーなら何もせず一覧へ
  const membership = await getMembership(user.id, invite.workspaceId);
  if (!membership) {
    await prisma.workspaceMember.create({
      data: { workspaceId: invite.workspaceId, userId: user.id, role: invite.role },
    });
  }

  redirect('/workspaces');
}
