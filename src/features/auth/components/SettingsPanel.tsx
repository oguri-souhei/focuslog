// 設定パネル(ダークモード等)
'use client';

import { FormControlLabel, Switch, Stack } from '@mui/material';
import { useThemeMode } from '@/shared/components/ThemeModeContext';
import { usePipEnabled } from '@/features/timer/hooks/usePipEnabled';

export function SettingsPanel() {
  // ThemeModeContext 経由で切り替えることで、アプリ全体のテーマに即時反映される
  const { mode, toggle } = useThemeMode();
  const [pipEnabled, setPipEnabled] = usePipEnabled();

  return (
    <Stack spacing={2}>
      <FormControlLabel
        control={<Switch checked={mode === 'dark'} onChange={toggle} />}
        label="ダークモード"
      />
      <FormControlLabel
        control={<Switch checked={pipEnabled} onChange={(e) => setPipEnabled(e.target.checked)} />}
        label="タイマーを PIP で表示する"
      />
      {/* TODO: その他の設定(通知、ポモドーロ設定など)を追加 */}
    </Stack>
  );
}
