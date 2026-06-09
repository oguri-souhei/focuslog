// 管理画面: ユーザー一覧(admin のみ)
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';

export const metadata = { title: 'ユーザー管理' };

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user || user.systemRole !== 'admin') {
    redirect('/');
  }

  // TODO: ユーザー一覧表示、停止/復元アクションの実装
  return (
    <div>
      <h1>ユーザー管理</h1>
      <p>TODO: ユーザー一覧、検索、停止/復元アクション</p>
    </div>
  );
}
