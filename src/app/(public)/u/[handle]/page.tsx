// 公開プロフィール(ISR、SEO 対応)
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md 「8. Lv2 評価項目マッピング」
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicProfile } from '@/features/auth/components/PublicProfile';
import { getPublicProfile } from '@/features/auth/lib/getPublicProfile';
import { formatDuration } from '@/features/timer/lib/formatDuration';

type Props = { params: Promise<{ handle: string }> };

// NOTE: ISR(1時間ごとに再生成)を選んだ理由
// - 認証不要の公開ページで全閲覧者に同じ内容を返す → リクエスト毎の SSR は過剰
// - 集計値(月間合計・ストリーク)の更新頻度は低く、1時間の鮮度遅延は許容できる
// - 静的 HTML を返せるため OGP クローラ(SNS シェア時のプレビュー取得)にも高速・安定して応答できる
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  // getPublicProfile は React cache() 済みなので、ページ本体との二重クエリにはならない
  const profile = await getPublicProfile(handle);
  // 非公開・不存在時はページ側で notFound() になるため最低限のタイトルのみ返す
  if (!profile) return { title: 'FocusLog' };

  // ドキュメントタイトルはルートレイアウトの title.template('%s | FocusLog')でブランド名が付くため、
  // ここではサフィックスを付けない(付けると "... | FocusLog | FocusLog" と二重になる)。
  // openGraph.title はテンプレート対象外なので、ここで明示的にブランド名を付与する
  const title = `${profile.name} の学習記録`;
  const description = `今月の記録 ${formatDuration(profile.monthlyTotalMs)}・連続 ${profile.streak} 日継続中 | FocusLog`;
  return {
    title,
    description,
    openGraph: {
      title: `${title} | FocusLog`,
      description,
      type: 'profile',
    },
  };
}

export default async function PublicProfilePage({ params }: Props) {
  const { handle } = await params;
  const profile = await getPublicProfile(handle);
  if (!profile) notFound();

  return (
    <main style={{ maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
      <PublicProfile profile={profile} />
    </main>
  );
}
