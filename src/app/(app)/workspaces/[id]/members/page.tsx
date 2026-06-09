// メンバー管理(owner のみアクセス可能)
// RSC でロールチェック(2層目の防御)
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { MembersList } from '@/features/workspaces/components/MembersList';

type Props = { params: Promise<{ id: string }> };

export default async function MembersPage({ params }: Props) {
  const { id } = await params;

  const user = await getCurrentUser();
  if (!user) redirect('/login');

  const membership = await getMembership(user.id, id);
  if (!membership) redirect('/workspaces');

  // TODO: ここで `membership.role !== 'owner'` の時の挙動を実装する
  //  → 推奨:`redirect(/workspaces/${id})` で詳細画面に戻す
  //  →    本当に owner だけのページなのか、editor も閲覧可かは仕様次第
  if (membership.role !== 'owner') {
    redirect(`/workspaces/${id}`);
  }

  return (
    <div>
      <h1>メンバー管理</h1>
      <MembersList workspaceId={id} />
    </div>
  );
}
