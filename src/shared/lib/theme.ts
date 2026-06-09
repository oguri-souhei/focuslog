// MUI テーマ定義
'use client';

import { createTheme } from '@mui/material/styles';

// TODO: ダークモード対応(useLocalStorage と組み合わせて切替可能に)
export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#3b82f6' },
    secondary: { main: '#f59e0b' },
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
