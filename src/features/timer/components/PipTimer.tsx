// PIP ウィンドウ内に描画されるタイマー表示
//
// NOTE: PIP は別ドキュメントのため Emotion(MUI)のスタイルが届かない。
// そのため MUI コンポーネントは使わず、テーマの palette を読んだインラインスタイルで描画する。
'use client';

import { useTheme } from '@mui/material/styles';
import { useTimer } from '@/features/timer/stores/useTimer';
import { useElapsedTime } from '@/features/timer/hooks/useElapsedTime';
import { formatDuration, getTimerLabel } from '@/features/timer/lib/formatDuration';

type PipTimerProps = {
  onTogglePause: () => void; // running なら一時停止、paused なら再開
  onStop: () => void;
};

export function PipTimer({ onTogglePause, onStop }: PipTimerProps) {
  const theme = useTheme();
  const status = useTimer((s) => s.status);
  const description = useTimer((s) => s.description);
  const elapsed = useElapsedTime();

  const statusLabel = status === 'running' ? '計測中' : '一時停止中';
  const clockColor =
    status === 'running' ? theme.palette.primary.main : theme.palette.text.secondary;

  const buttonStyle: React.CSSProperties = {
    flex: 1,
    padding: '8px 0',
    fontSize: 14,
    fontWeight: 600,
    borderRadius: 8,
    border: `1px solid ${theme.palette.divider}`,
    cursor: 'pointer',
  };

  return (
    <div
      style={{
        boxSizing: 'border-box',
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: 16,
        fontFamily: 'system-ui, sans-serif',
        backgroundColor: theme.palette.background.default,
        color: theme.palette.text.primary,
      }}
    >
      <span style={{ fontSize: 12, fontWeight: 600, color: theme.palette.text.secondary }}>
        {statusLabel}
      </span>
      <span
        style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, "Roboto Mono", monospace',
          fontVariantNumeric: 'tabular-nums',
          fontSize: 40,
          fontWeight: 600,
          lineHeight: 1,
          color: clockColor,
        }}
      >
        {formatDuration(elapsed)}
      </span>
      {description && (
        <span
          style={{
            fontSize: 13,
            maxWidth: '100%',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
            color: theme.palette.text.secondary,
          }}
        >
          {description}
        </span>
      )}
      <div style={{ display: 'flex', gap: 8, width: '100%', marginTop: 4 }}>
        <button
          type="button"
          onClick={onTogglePause}
          style={{
            ...buttonStyle,
            backgroundColor: theme.palette.primary.main,
            color: theme.palette.primary.contrastText,
            borderColor: theme.palette.primary.main,
          }}
        >
          {getTimerLabel(status)}
        </button>
        <button
          type="button"
          onClick={onStop}
          style={{
            ...buttonStyle,
            backgroundColor: 'transparent',
            color: theme.palette.error.main,
            borderColor: theme.palette.error.main,
          }}
        >
          停止
        </button>
      </div>
    </div>
  );
}
