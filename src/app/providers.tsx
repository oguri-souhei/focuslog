'use client';

import { useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { createAppTheme } from '@/shared/lib/theme';
import { ThemeModeProvider, useThemeMode } from '@/shared/components/ThemeModeContext';

// ThemeModeProvider の内側で mode を読むための子コンポーネント
function MuiThemeProvider({ children }: { children: React.ReactNode }) {
  const { mode } = useThemeMode();
  // NOTE: createTheme は呼ぶたびにテーマオブジェクト全体を再計算するコストがあるため、
  // useMemo で mode が変わったときだけ再生成する(再レンダーごとの生成を防ぐ)
  const theme = useMemo(() => createAppTheme(mode), [mode]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  // QueryClient は SSR 対応のため useState で1度だけ生成
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1分
            refetchOnWindowFocus: false,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeModeProvider>
        <MuiThemeProvider>{children}</MuiThemeProvider>
      </ThemeModeProvider>
    </QueryClientProvider>
  );
}
