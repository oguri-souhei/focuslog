// 設定パネル(ダークモード等)
'use client';

import { FormControlLabel, Switch, Stack } from '@mui/material';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

export function SettingsPanel() {
  const [theme, setTheme] = useLocalStorage<'light' | 'dark'>('theme', 'light');

  return (
    <Stack spacing={2}>
      <FormControlLabel
        control={
          <Switch
            checked={theme === 'dark'}
            onChange={(e) => setTheme(e.target.checked ? 'dark' : 'light')}
          />
        }
        label="ダークモード"
      />
      {/* TODO: その他の設定(通知、ポモドーロ設定など)を追加 */}
    </Stack>
  );
}
