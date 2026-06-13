// PipTimer の単体テスト(PIP ウィンドウ内に描画される中身)
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from '@mui/material/styles';
import { createAppTheme } from '@/shared/lib/theme';
import { PipTimer } from '@/features/timer/components/PipTimer';
import { useTimer } from '@/features/timer/stores/useTimer';

function renderPipTimer(props: { onTogglePause?: () => void; onStop?: () => void } = {}) {
  return render(
    <ThemeProvider theme={createAppTheme('light')}>
      <PipTimer
        onTogglePause={props.onTogglePause ?? (() => {})}
        onStop={props.onStop ?? (() => {})}
      />
    </ThemeProvider>,
  );
}

describe('PipTimer', () => {
  beforeEach(() => {
    useTimer.setState({
      status: 'idle',
      startedAt: null,
      accumulatedMs: 0,
      description: '',
      projectId: null,
    });
  });

  it('paused 状態: 経過時間・ステータス・作業内容・ボタンを表示する', () => {
    useTimer.setState({
      status: 'paused',
      startedAt: null,
      accumulatedMs: 3661000, // 01:01:01
      description: '資料作成',
    });

    renderPipTimer();

    expect(screen.getByText('01:01:01')).toBeInTheDocument();
    expect(screen.getByText('一時停止中')).toBeInTheDocument();
    expect(screen.getByText('資料作成')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '再開' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '停止' })).toBeInTheDocument();
  });

  it('running 状態: ステータス「計測中」と「一時停止」ボタンを表示する', () => {
    useTimer.setState({ status: 'running', startedAt: Date.now(), accumulatedMs: 0 });

    renderPipTimer();

    expect(screen.getByText('計測中')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '一時停止' })).toBeInTheDocument();
  });

  it('一時停止/再開ボタンで onTogglePause が呼ばれる', async () => {
    const user = userEvent.setup();
    const onTogglePause = vi.fn();
    useTimer.setState({ status: 'running', startedAt: Date.now(), accumulatedMs: 0 });

    renderPipTimer({ onTogglePause });
    await user.click(screen.getByRole('button', { name: '一時停止' }));

    expect(onTogglePause).toHaveBeenCalledTimes(1);
  });

  it('停止ボタンで onStop が呼ばれる', async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    useTimer.setState({ status: 'running', startedAt: Date.now(), accumulatedMs: 0 });

    renderPipTimer({ onStop });
    await user.click(screen.getByRole('button', { name: '停止' }));

    expect(onStop).toHaveBeenCalledTimes(1);
  });
});
