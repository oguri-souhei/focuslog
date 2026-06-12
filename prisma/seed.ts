// Seed データ:開発用の初期データ投入
// 実行: npm run prisma:seed
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { addMinutes, differenceInMinutes, set, subDays } from 'date-fns';

const prisma = new PrismaClient();

// min 以上 max 以下のランダムな整数を返す
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// サンプルエントリの説明文(ここからランダムに選ぶ)
const DESCRIPTIONS = [
  'React 学習',
  'API 実装',
  '設計レビュー',
  'リファクタリング',
  'ドキュメント作成',
];

async function main() {
  // 開発用シードなので cost 12 のままで問題ない(本番のハッシュ生成は signup API 側の責務)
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

  // 通常ユーザーの公開プロフィール(/u/[handle] の動作確認用)。
  // handle 設定 UI は未実装(SettingsPanel の TODO)のため、デモ用にここで公開状態で作成する
  await prisma.userProfile.upsert({
    where: { userId: user.id },
    update: { publicHandle: 'souhei', isPublic: true },
    create: { userId: user.id, publicHandle: 'souhei', isPublic: true },
  });

  // 個人用ワークスペース(name にユニーク制約がなく upsert できないため、findFirst で存在チェック)
  let workspace = await prisma.workspace.findFirst({
    where: { name: '個人用', ownerId: user.id },
  });
  if (!workspace) {
    workspace = await prisma.workspace.create({
      data: {
        name: '個人用',
        ownerId: user.id,
        members: {
          create: [{ userId: user.id, role: 'owner' }],
        },
      },
    });
  }

  // 管理者にも個人用ワークスペースを付与する
  // signup 経由のユーザーは必ず個人用 WS を持つ(/api/workspaces/current が前提にしている不変条件)。
  // admin は upsert で作られこの導線を通らないため、ここで明示的に作成する
  const adminWorkspace = await prisma.workspace.findFirst({
    where: { name: '個人用', ownerId: admin.id },
  });
  if (!adminWorkspace) {
    await prisma.workspace.create({
      data: {
        name: '個人用',
        ownerId: admin.id,
        members: {
          create: [{ userId: admin.id, role: 'owner' }],
        },
      },
    });
  }

  // プロジェクト3つ(ワークスペース同様、既にあれば作らない)
  let projects = await prisma.project.findMany({ where: { workspaceId: workspace.id } });
  if (projects.length === 0) {
    projects = await Promise.all([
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
  }

  /**
   * NOTE: シードの冪等性
   * TimeEntry はランダム生成で自然キーがなく upsert できないため、
   * 「対象ユーザーの分を全削除 → 一括投入」の delete-and-insert 方式で再実行可能にしている
   */
  await prisma.timeEntry.deleteMany({ where: { userId: user.id } });

  // 過去30日分のサンプルエントリ(1日 3〜4 件、9〜18時、30〜120分)
  // 未来時刻のエントリができないよう「昨日」から30日分さかのぼる
  const entries = [];
  for (let daysAgo = 1; daysAgo <= 30; daysAgo++) {
    const dayStart = set(subDays(new Date(), daysAgo), {
      hours: 9,
      minutes: 0,
      seconds: 0,
      milliseconds: 0,
    });
    const dayEnd = set(dayStart, { hours: 18 });

    const entriesPerDay = randomInt(3, 4);
    // cursor を進めながら順に生成することで、同日内のエントリが重複(時間の重なり)しないようにする
    let cursor = dayStart;
    for (let i = 0; i < entriesPerDay; i++) {
      const startedAt = addMinutes(cursor, randomInt(0, 45));
      // 18時を超えないように残り時間で打ち切り
      const remainingMin = differenceInMinutes(dayEnd, startedAt);
      if (remainingMin < 30) break;
      const durationMin = randomInt(30, Math.min(120, remainingMin));
      const stoppedAt = addMinutes(startedAt, durationMin);
      cursor = stoppedAt;

      entries.push({
        startedAt,
        stoppedAt,
        totalMs: durationMin * 60 * 1000,
        description: DESCRIPTIONS[randomInt(0, DESCRIPTIONS.length - 1)],
        // 2割は未分類(projectId: null)にしてレポート画面の表示を確認しやすくする
        projectId:
          Math.random() < 0.2 ? null : (projects[randomInt(0, projects.length - 1)]?.id ?? null),
        userId: user.id,
        workspaceId: workspace.id,
      });
    }
  }

  /**
   * NOTE: createMany による一括 INSERT
   * 100件をループで create すると 100 回の INSERT(N+1)になるため、
   * createMany で 1 クエリにまとめてシードの実行時間と DB 負荷を抑えている
   */
  const { count: entryCount } = await prisma.timeEntry.createMany({ data: entries });

  console.log({ admin, user, workspace, projects, entryCount });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
