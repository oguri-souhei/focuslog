// タイマーの PIP 表示を有効にするかの個人設定(localStorage)
// 設定画面で書き込み、タイマー画面で読み取る。
import { useEffect, useState } from 'react';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

export const PIP_ENABLED_KEY = 'focuslog-pip-enabled';

export function usePipEnabled(): [boolean, (v: boolean) => void] {
  const [stored, setStored] = useLocalStorage<boolean>(PIP_ENABLED_KEY, false);

  // NOTE: hydration mismatch 回避(ThemeModeContext と同じ方針)。
  // SSR/初回描画は常に false に揃え、マウント後に localStorage の値を反映する。
  const [mounted, setMounted] = useState(false);
  // マウント検知の定石(意図的な setState)
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  return [mounted ? stored : false, setStored];
}
