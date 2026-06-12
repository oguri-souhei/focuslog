// MUI テーマ定義
'use client';

import { createTheme, type Theme } from '@mui/material/styles';

// mode に応じたテーマを生成する(light は従来のパレットを維持)
// dark の primary/secondary は light と同系統の明るめトーン(暗背景でのコントラスト確保)
export function createAppTheme(mode: 'light' | 'dark'): Theme {
  return createTheme({
    palette: {
      mode,
      primary: { main: mode === 'light' ? '#3b82f6' : '#60a5fa' },
      secondary: { main: mode === 'light' ? '#f59e0b' : '#fbbf24' },
    },
    typography: {
      fontFamily: [
        '-apple-system',
        'BlinkMacSystemFont',
        '"Segoe UI"',
        'Roboto',
        '"Helvetica Neue"',
        'sans-serif',
      ].join(','),
    },
    shape: { borderRadius: 8 },
  });
}
