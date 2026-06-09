// Seed データ:開発用の初期データ投入
// 実行: npm run prisma:seed
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // TODO: パスワード強度を確認・調整(現状 cost 12)
  const passwordHash = await bcrypt.hash('password123', 12);

  // 管理者ユーザー
  const admin = await prisma.user.upsert({
    where: { email: 'admin@focuslog.local' },
    update: {},
    create: {
      email: 'admin@focuslog.local',
      passwordHash,
      name: 'Admin',
      systemRole: 'admin',
    },
  });

  // 通常ユーザー
  const user = await prisma.user.upsert({
    where: { email: 'user@focuslog.local' },
    update: {},
    create: {
      email: 'user@focuslog.local',
      passwordHash,
      name: '小栗颯平',
      systemRole: 'user',
    },
  });

  // 個人用ワークスペース
  const workspace = await prisma.workspace.create({
    data: {
      name: '個人用',
      ownerId: user.id,
      members: {
        create: [{ userId: user.id, role: 'owner' }],
      },
    },
  });

  // プロジェクト3つ
  const projects = await Promise.all([
    prisma.project.create({
      data: { name: '学習', color: '#3b82f6', workspaceId: workspace.id },
    }),
    prisma.project.create({
      data: { name: '業務', color: '#10b981', workspaceId: workspace.id },
    }),
    prisma.project.create({
      data: { name: '副業', color: '#f59e0b', workspaceId: workspace.id },
    }),
  ]);

  // TODO: 過去30日分のサンプルエントリを100件程度生成する
  // ヒント: faker + date-fns/subDays でランダム生成

  console.log({ admin, user, workspace, projects });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
