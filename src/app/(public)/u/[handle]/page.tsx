// 公開プロフィール(ISR、SEO 対応)
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md 「8. Lv2 評価項目マッピング」
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicProfile } from '@/features/auth/components/PublicProfile';
import { getPublicProfile } from '@/features/auth/lib/getPublicProfile';

type Props = { params: Promise<{ handle: string }> };

// ISR: 1時間ごとに再生成
export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { handle } = await params;
  // TODO: 動的な OGP メタタグを生成
  return {
    title: `${handle} のプロフィール`,
    description: `${handle} の学習・作業時間のサマリ`,
    openGraph: {
      title: `${handle} | FocusLog`,
      description: `${handle} の学習・作業時間のサマリ`,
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
