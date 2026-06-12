// タイマー画面のメインコンポーネント
'use client';

import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { useQueryClient } from '@tanstack/react-query';
import { useTimer, type StopPayload } from '@/features/timer/stores/useTimer';
import { useElapsedTime } from '@/features/timer/hooks/useElapsedTime';
import { formatDuration, getTimerLabel } from '@/features/timer/lib/formatDuration';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useCurrentWorkspace } from '@/features/workspaces/hooks/useCurrentWorkspace';

export function TimerPanel() {
  const status = useTimer((s) => s.status);
  const description = useTimer((s) => s.description);
  const projectId = useTimer((s) => s.projectId);
  const start = useTimer((s) => s.start);
  const pause = useTimer((s) => s.pause);
  const resume = useTimer((s) => s.resume);
  const stop = useTimer((s) => s.stop);

  const elapsed = useElapsedTime();

  const { data: projectsData } = useProjects();
  const { data: workspaceData } = useCurrentWorkspace();
  const queryClient = useQueryClient();

  // 開始時バリデーションのエラー文言(helperText で表示)
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  // NOTE: API 失敗時はペイロードを捨てずに state に保持し「再試行」できるようにする。
  // stop() の時点でストアはリセット済みなので、ここで保持しないと計測値が失われてしまう。
  const [failedPayload, setFailedPayload] = useState<StopPayload | null>(null);

  const handlePrimary = () => {
    if (status === 'idle') {
      // 説明文が空なら開始させない(プロジェクトは未分類可)
      if (description.trim() === '') {
        setDescriptionError('作業内容を入力してください');
        return;
      }
      setDescriptionError(null);
      start({ description, projectId });
    } else if (status === 'running') {
      pause();
    } else if (status === 'paused') {
      resume();
    }
  };

  // エントリ作成(POST)→ 成功時に履歴一覧のキャッシュを無効化
  const saveEntry = async (payload: StopPayload) => {
    setFailedPayload(null);
    try {
      const workspaceId = workspaceData?.workspace.id;
      if (!workspaceId) throw new Error('ワークスペースが取得できていません');

      const res = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...payload,
          description: payload.description || null,
          workspaceId,
        }),
      });
      if (!res.ok) throw new Error('エントリの保存に失敗しました');

      await queryClient.invalidateQueries({ queryKey: ['entries'] });
    } catch {
      setFailedPayload(payload);
    }
  };

  const handleStop = () => {
    void saveEntry(stop());
  };

  return (
    <Stack spacing={3} sx={{ maxWidth: 480, mx: 'auto', mt: 4, textAlign: 'center' }}>
      <h1 style={{ fontSize: 64, fontFamily: 'monospace', margin: 0 }}>
        {formatDuration(elapsed)}
      </h1>

      {failedPayload && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={() => void saveEntry(failedPayload)}>
              再試行
            </Button>
          }
        >
          エントリの保存に失敗しました(計測時間 {formatDuration(failedPayload.totalMs)})
        </Alert>
      )}

      <FormControl fullWidth disabled={status !== 'idle'}>
        <InputLabel id="timer-project-label">プロジェクト</InputLabel>
        <Select
          labelId="timer-project-label"
          label="プロジェクト"
          value={projectId ?? ''}
          onChange={(e) =>
            useTimer.setState({ projectId: e.target.value === '' ? null : e.target.value })
          }
        >
          <MenuItem value="">未分類</MenuItem>
          {projectsData?.projects.map((project) => (
            <MenuItem key={project.id} value={project.id}>
              <Box
                component="span"
                sx={{
                  display: 'inline-block',
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  bgcolor: project.color,
                  mr: 1,
                }}
              />
              {project.name}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        label="作業内容"
        value={description}
        onChange={(e) => {
          setDescriptionError(null);
          useTimer.setState({ description: e.target.value });
        }}
        error={descriptionError !== null}
        helperText={descriptionError}
        disabled={status === 'running'}
        fullWidth
      />

      <Stack direction="row" spacing={2} justifyContent="center">
        <Button variant="contained" onClick={handlePrimary} size="large">
          {getTimerLabel(status)}
        </Button>
        {status !== 'idle' && (
          <Button variant="outlined" color="error" onClick={handleStop} size="large">
            停止
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
