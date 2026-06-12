// ダークモード切替ボタン(ヘッダー用)
'use client';

import { IconButton } from '@mui/material';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useThemeMode } from '@/shared/components/ThemeModeContext';

export function DarkModeToggle() {
  const { mode, toggle } = useThemeMode();

  return (
    <IconButton color="inherit" aria-label="ダークモード切替" onClick={toggle}>
      {/* 現在のモードに応じてアイコンを切替(dark 中は太陽 = light へ戻すことを示唆) */}
      {mode === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
    </IconButton>
  );
}
