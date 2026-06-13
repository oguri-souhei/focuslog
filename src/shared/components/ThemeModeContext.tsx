// テーマモード(light/dark)の Context
'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

type ThemeMode = 'light' | 'dark';

type ThemeModeContextValue = {
  mode: ThemeMode;
  toggle: () => void;
};

const ThemeModeContext = createContext<ThemeModeContextValue | null>(null);

export function ThemeModeProvider({ children }: { children: React.ReactNode }) {
  const [stored, setStored] = useLocalStorage<ThemeMode>('focuslog-theme', 'light');

  /**
   * NOTE: hydration mismatch 回避
   * SSR では localStorage を読めないためサーバーは常に 'light' で HTML を生成する。
   * クライアント初回描画も 'light' に揃え、マウント後(useEffect)に localStorage の
   * 値を反映することで、サーバー HTML とクライアント初回描画の不一致を防ぐ。
   */
  const [mounted, setMounted] = useState(false);
  // マウント検知の定石。上記 NOTE の通り hydration 回避のための意図的な setState
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const mode = mounted ? stored : 'light';

  const value = useMemo(
    () => ({
      mode,
      toggle: () => setStored(mode === 'dark' ? 'light' : 'dark'),
    }),
    [mode, setStored],
  );

  return <ThemeModeContext.Provider value={value}>{children}</ThemeModeContext.Provider>;
}

export function useThemeMode(): ThemeModeContextValue {
  const ctx = useContext(ThemeModeContext);
  if (!ctx) throw new Error('useThemeMode は ThemeModeProvider 内で使用してください');
  return ctx;
}
