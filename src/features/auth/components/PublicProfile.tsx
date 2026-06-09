// 公開プロフィール表示
import { formatDuration } from '@/features/timer/lib/formatDuration';

type Props = {
  profile: {
    handle: string;
    name: string;
    avatarUrl: string | null;
    totalMs: number;
    streak: number;
  };
};

export function PublicProfile({ profile }: Props) {
  return (
    <article>
      <header>
        <h1>{profile.name}</h1>
        <p>@{profile.handle}</p>
      </header>
      <section>
        <p>累計時間: {formatDuration(profile.totalMs)}</p>
        <p>連続日数: {profile.streak} 日</p>
      </section>
      {/* TODO: プロジェクト別比率の円グラフ表示(必要なら) */}
    </article>
  );
}
