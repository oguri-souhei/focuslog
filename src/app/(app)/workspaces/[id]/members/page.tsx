// メンバー管理(owner のみアクセス可能)
// RSC でロールチェック(2層目の防御)
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { MembersList } from '@/features/workspaces/components/MembersList';
import { PageHeading } from '@/shared/components/PageHeading';

type Props = { params: Promise<{ id: string }> };

export default async function MembersPage({ params }: Props) {
  const { id } = await params;

  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const membership = await getMembership(user.id, id);
  if (!membership) redirect('/workspaces');

  // メンバー管理(ロール変更・削除・招待)は owner 専用のため、
  // owner 以外はワークスペース一覧へ戻す(詳細画面は存在しない)
  if (membership.role !== 'owner') {
    redirect('/workspaces');
  }

  return (
    <div>
      <PageHeading title="メンバー管理" />
      <MembersList workspaceId={id} />
    </div>
  );
}
