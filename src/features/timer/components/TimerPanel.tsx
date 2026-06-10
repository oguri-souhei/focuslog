// タイマー画面のメインコンポーネント
'use client';

import { Button, TextField, Stack } from '@mui/material';
import { useTimer } from '@/features/timer/stores/useTimer';
import { useElapsedTime } from '@/features/timer/hooks/useElapsedTime';
import { formatDuration, getTimerLabel } from '@/features/timer/lib/formatDuration';

export function TimerPanel() {
  const status = useTimer((s) => s.status);
  const description = useTimer((s) => s.description);
  const start = useTimer((s) => s.start);
  const pause = useTimer((s) => s.pause);
  const resume = useTimer((s) => s.resume);
  const stop = useTimer((s) => s.stop);

  const elapsed = useElapsedTime();

  const handlePrimary = () => {
    // TODO: 説明文・プロジェクト ID が未選択時のバリデーション
    if (status === 'idle') start({ description, projectId: null });
    else if (status === 'running') pause();
    else if (status === 'paused') resume();
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 480, mx: 'auto', mt: 4, textAlign: 'center' }}>
      <h1 style={{ fontSize: 64, fontFamily: 'monospace', margin: 0 }}>
        {formatDuration(elapsed)}
      </h1>

      {/* TODO: プロジェクト選択(Select コンポーネント) */}
      <TextField
        label="作業内容"
        value={description}
        onChange={(e) => useTimer.setState({ description: e.target.value })}
        disabled={status === 'running'}
        fullWidth
      />

      <Stack direction="row" spacing={2} justifyContent="center">
        <Button variant="contained" onClick={handlePrimary} size="large">
          {getTimerLabel(status)}
        </Button>
        {status !== 'idle' && (
          <Button variant="outlined" color="error" onClick={() => stop()} size="large">
            停止
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
