// タイマー画面のメインコンポーネント
'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import PictureInPictureAltOutlinedIcon from '@mui/icons-material/PictureInPictureAltOutlined';
import { useQueryClient } from '@tanstack/react-query';
import { useTimer, type StopPayload } from '@/features/timer/stores/useTimer';
import { useElapsedTime } from '@/features/timer/hooks/useElapsedTime';
import { formatDuration, getTimerLabel } from '@/features/timer/lib/formatDuration';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useCurrentWorkspace } from '@/features/workspaces/hooks/useCurrentWorkspace';
import { usePipEnabled } from '@/features/timer/hooks/usePipEnabled';
import { usePipWindow } from '@/features/timer/hooks/usePipWindow';
import { PipTimer } from '@/features/timer/components/PipTimer';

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

  // PIP 表示(設定 ON ＆ 対応ブラウザのときだけ機能を提供)
  const [pipEnabled] = usePipEnabled();
  const { pipWindow, isSupported: pipSupported, open: openPip, close: closePip } = usePipWindow();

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

  // タイマーが idle に戻ったら(停止後など)開いている PIP は閉じる
  useEffect(() => {
    if (status === 'idle' && pipWindow) closePip();
  }, [status, pipWindow, closePip]);

  // PIP ボタンの表示条件: 設定 ON ＆ 対応ブラウザ ＆ 計測中/一時停止中 ＆ 未オープン
  const showPipButton = pipEnabled && pipSupported && status !== 'idle' && !pipWindow;

  // 状態に応じた時計の色と見出しラベル
  const clockColor =
    status === 'running' ? 'primary.main' : status === 'paused' ? 'text.secondary' : 'text.primary';
  const statusLabel =
    status === 'running' ? '計測中' : status === 'paused' ? '一時停止中' : '待機中';

  return (
    <Card sx={{ maxWidth: 460, mx: 'auto', mt: 3, p: { xs: 3, sm: 4 } }}>
      <Stack spacing={3} sx={{ textAlign: 'center' }}>
        <Box>
          <Chip
            label={statusLabel}
            size="small"
            color={status === 'running' ? 'primary' : 'default'}
            variant={status === 'running' ? 'filled' : 'outlined'}
            sx={{ mb: 2, fontWeight: 600 }}
          />
          <Typography
            component="p"
            sx={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, "Roboto Mono", monospace',
              fontVariantNumeric: 'tabular-nums',
              fontSize: { xs: 56, sm: 68 },
              fontWeight: 600,
              lineHeight: 1,
              letterSpacing: '0.01em',
              color: clockColor,
            }}
          >
            {formatDuration(elapsed)}
          </Typography>
        </Box>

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

        <Stack direction="row" spacing={1.5} justifyContent="center">
          <Button variant="contained" onClick={handlePrimary} size="large" sx={{ flex: 1 }}>
            {getTimerLabel(status)}
          </Button>
          {status !== 'idle' && (
            <Button
              variant="outlined"
              color="error"
              onClick={handleStop}
              size="large"
              sx={{ flex: 1 }}
            >
              停止
            </Button>
          )}
        </Stack>

        {showPipButton && (
          <Button
            variant="text"
            size="small"
            startIcon={<PictureInPictureAltOutlinedIcon />}
            onClick={() => void openPip()}
            sx={{ alignSelf: 'center' }}
          >
            PIPで表示
          </Button>
        )}
      </Stack>

      {/* PIP ウィンドウへ同じ React ツリーから描画(ストア/テーマ/queryClient を共有) */}
      {pipWindow &&
        createPortal(
          <PipTimer onTogglePause={handlePrimary} onStop={handleStop} />,
          pipWindow.document.body,
        )}
    </Card>
  );
}
