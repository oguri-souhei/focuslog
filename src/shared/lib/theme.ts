// MUI テーマ定義(モダン・ミニマル: ニュートラル基調 + インディゴ1アクセント)
'use client';

import { createTheme, alpha, type Theme } from '@mui/material/styles';

// アクセント色はインディゴ1色に集約(light/dark で明度だけ変える)
const ACCENT = { light: '#4f46e5', dark: '#818cf8' };

// システムフォントスタック(San Francisco / Segoe UI / Roboto)。Inter 等の追加なしで十分綺麗
const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

// mode に応じたテーマを生成する。
// 影は使わず「薄い1pxの罫線 + フラットな面」で奥行きを表現する(モダン・ミニマルの肝)
export function createAppTheme(mode: 'light' | 'dark'): Theme {
  const isLight = mode === 'light';

  return createTheme({
    palette: {
      mode,
      primary: { main: isLight ? ACCENT.light : ACCENT.dark },
      secondary: { main: isLight ? '#0d9488' : '#2dd4bf' },
      background: {
        // default はオフホワイト/ニアブラック、paper(カード等)は純白/やや明るいダーク
        default: isLight ? '#fafafa' : '#0a0a0b',
        paper: isLight ? '#ffffff' : '#161618',
      },
      text: {
        primary: isLight ? '#18181b' : '#fafafa',
        secondary: isLight ? '#71717a' : '#a1a1aa',
      },
      divider: isLight ? '#e8e8eb' : '#27272a',
      error: { main: isLight ? '#dc2626' : '#f87171' },
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: FONT_STACK,
      h1: { fontWeight: 700, letterSpacing: '-0.025em' },
      h2: { fontWeight: 700, letterSpacing: '-0.02em' },
      h3: { fontWeight: 600, letterSpacing: '-0.02em' },
      h4: { fontWeight: 600, letterSpacing: '-0.015em' },
      h5: { fontWeight: 600, letterSpacing: '-0.01em' },
      h6: { fontWeight: 600 },
      subtitle1: { fontWeight: 600 },
      button: { fontWeight: 600 },
    },
    components: {
      // 全面で影を撤去しフラットに(背景グラデーションも消す)
      MuiAppBar: {
        defaultProps: { elevation: 0, color: 'default' },
        styleOverrides: {
          root: ({ theme }) => ({
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
            borderBottom: `1px solid ${theme.palette.divider}`,
            backgroundImage: 'none',
          }),
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: ({ theme }) => ({
            backgroundColor: theme.palette.background.paper,
            borderRight: `1px solid ${theme.palette.divider}`,
            backgroundImage: 'none',
          }),
        },
      },
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: {
          root: ({ theme }) => ({
            border: `1px solid ${theme.palette.divider}`,
            backgroundImage: 'none',
          }),
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: 'none' } },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { textTransform: 'none', borderRadius: 10 },
          sizeLarge: { paddingTop: 10, paddingBottom: 10, fontSize: '1rem' },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: { root: { borderRadius: 10 } },
      },
      // サイドバーのナビ項目: 角丸ホバー + アクティブ時はアクセント色で塗る
      MuiListItemButton: {
        styleOverrides: {
          root: ({ theme }) => ({
            borderRadius: 10,
            marginInline: 8,
            '&.Mui-selected': {
              backgroundColor: alpha(theme.palette.primary.main, isLight ? 0.1 : 0.22),
              color: theme.palette.primary.main,
              '& .MuiListItemIcon-root': { color: theme.palette.primary.main },
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, isLight ? 0.14 : 0.28),
              },
            },
          }),
        },
      },
    },
  });
}
