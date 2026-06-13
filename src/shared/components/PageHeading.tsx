// ページ見出しの共通コンポーネント(全ページでタイトルの体裁を統一する)
// 右側に任意のアクション(ボタン等)を置けるよう action スロットを用意
import type { ReactNode } from 'react';
import { Box, Typography } from '@mui/material';

export function PageHeading({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 2,
        mb: 3,
      }}
    >
      <Typography variant="h4" component="h1" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
      {action}
    </Box>
  );
}
