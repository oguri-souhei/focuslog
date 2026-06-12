// 公開プロフィール表示
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import type { PublicProfileData } from '@/features/auth/lib/getPublicProfile';

type Props = {
  profile: PublicProfileData;
};

export function PublicProfile({ profile }: Props) {
  return (
    <article>
      <header>
        <h1>{profile.name}</h1>
        <p>@{profile.handle}</p>
      </header>
      <section>
        <p>今月の合計: {formatDuration(profile.monthlyTotalMs)}</p>
        <p>連続日数: {profile.streak} 日</p>
      </section>
      {/* プロジェクト別比率は円グラフではなく LinearProgress のバー表示で実装
          (チャートライブラリの依存追加なしで比率が伝わり、SSR/ISR でもそのまま描画できる) */}
      {profile.projectBreakdown.length > 0 && (
        <section>
          <Typography variant="h6" component="h2" sx={{ mt: 2 }}>
            今月のプロジェクト別内訳
          </Typography>
          <Stack spacing={1.5} sx={{ mt: 1 }}>
            {profile.projectBreakdown.map((item, index) => {
              const ratio =
                profile.monthlyTotalMs > 0
                  ? Math.round((item.totalMs / profile.monthlyTotalMs) * 100)
                  : 0;
              return (
                <Box key={`${item.name}-${index}`}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">{item.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {formatDuration(item.totalMs)}({ratio}%)
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={ratio}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      // プロジェクトカラーをバーに反映
                      '& .MuiLinearProgress-bar': { backgroundColor: item.color },
                    }}
                  />
                </Box>
              );
            })}
          </Stack>
        </section>
      )}
    </article>
  );
}
