// 管理画面: ユーザー一覧(admin のみ)
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { prisma } from '@/shared/lib/prisma';
import { AdminUsersList } from '@/features/admin/components/AdminUsersList';

export const metadata = { title: 'ユーザー管理' };

export default async function AdminUsersPage() {
  const user = await getCurrentUser();
  if (!user || user.systemRole !== 'admin') {
    redirect('/');
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      systemRole: true,
      suspendedAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div>
      <h1>ユーザー管理</h1>
      <AdminUsersList users={users} currentUserId={user.id} />
    </div>
  );
}
