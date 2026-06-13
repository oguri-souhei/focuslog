// TimerPanel の結合テスト(MSW + TanStack Query)
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { server } from '@/../tests/mocks/server';
import { TimerPanel } from '@/features/timer/components/TimerPanel';
import { useTimer } from '@/features/timer/stores/useTimer';

// GET /api/workspaces/current は handlers.ts に既定義がないため各テストで登録する
const workspaceHandler = http.get('/api/workspaces/current', () =>
  HttpResponse.json({ workspace: { id: 'ws1', name: '個人', role: 'owner' } }),
);

// Document PiP API のモック。document.body には createPortal 先として実 DOM ノードを使う。
function installPip() {
  const fakeWin = {
    document: { body: document.createElement('div') },
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    close: vi.fn(),
  } as unknown as Window;
  const requestWindow = vi.fn().mockResolvedValue(fakeWin);
  Object.defineProperty(window, 'documentPictureInPicture', {
    value: { requestWindow, window: null },
    configurable: true,
    writable: true,
  });
  return requestWindow;
}

function renderTimerPanel() {
  // テストごとに QueryClient を作り直してキャッシュ汚染を防ぐ(retry 無効で失敗を即検出)
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <TimerPanel />
    </QueryClientProvider>,
  );
}

describe('TimerPanel', () => {
  beforeEach(() => {
    // PIP 設定など localStorage 由来の状態がテスト間で漏れないようにクリア
    localStorage.clear();
    // Zustand ストアはモジュールシングルトンなのでテストごとにリセット
    useTimer.setState({
      status: 'idle',
      startedAt: null,
      accumulatedMs: 0,
      description: '',
      projectId: null,
    });
  });

  afterEach(() => {
    // @ts-expect-error -- テスト用の後始末
    delete window.documentPictureInPicture;
  });

  it('作業内容が空のままでは開始できない', async () => {
    const user = userEvent.setup();
    server.use(workspaceHandler);
    renderTimerPanel();

    await user.click(screen.getByRole('button', { name: '開始' }));

    expect(await screen.findByText('作業内容を入力してください')).toBeInTheDocument();
    // タイマーは開始されない(ボタンが「開始」のまま、停止ボタンも出ない)
    expect(screen.getByRole('button', { name: '開始' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '停止' })).not.toBeInTheDocument();
  });

  it('開始→停止で POST /api/entries に正しい body が送られる', async () => {
    const user = userEvent.setup();
    let captured: Record<string, unknown> | null = null;
    server.use(
      workspaceHandler,
      http.post('/api/entries', async ({ request }) => {
        captured = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ entry: { id: 'new' } }, { status: 201 });
      }),
    );
    renderTimerPanel();

    // プロジェクトを選択(MUI Select はクリックで listbox を開く)
    await user.click(screen.getByLabelText('プロジェクト'));
    await user.click(await screen.findByRole('option', { name: '学習' }));

    await user.type(screen.getByLabelText('作業内容'), '資料作成');
    await user.click(screen.getByRole('button', { name: '開始' }));
    await user.click(screen.getByRole('button', { name: '停止' }));

    await waitFor(() => {
      expect(captured).not.toBeNull();
    });
    expect(captured).toMatchObject({
      description: '資料作成',
      projectId: 'p1',
      workspaceId: 'ws1',
    });
    const body = captured as unknown as { startedAt: string; stoppedAt: string; totalMs: number };
    expect(body.totalMs).toBeGreaterThanOrEqual(0);
    expect(new Date(body.startedAt).getTime()).not.toBeNaN();
    expect(new Date(body.stoppedAt).getTime()).not.toBeNaN();

    // 停止後は idle に戻る
    expect(screen.getByRole('button', { name: '開始' })).toBeInTheDocument();
  });

  it('running 中はプロジェクト選択が disabled になる', async () => {
    const user = userEvent.setup();
    server.use(workspaceHandler);
    renderTimerPanel();

    await user.type(screen.getByLabelText('作業内容'), '集中作業');
    await user.click(screen.getByRole('button', { name: '開始' }));

    expect(screen.getByLabelText('プロジェクト')).toHaveAttribute('aria-disabled', 'true');
  });

  it('PIP: 設定 OFF のときは running でも PIP ボタンを表示しない', async () => {
    const user = userEvent.setup();
    server.use(workspaceHandler);
    installPip(); // 対応ブラウザでも設定 OFF なら出さない
    renderTimerPanel();

    await user.type(screen.getByLabelText('作業内容'), '集中作業');
    await user.click(screen.getByRole('button', { name: '開始' }));

    expect(screen.queryByRole('button', { name: 'PIPで表示' })).not.toBeInTheDocument();
  });

  it('PIP: 設定 ON でも idle のときは PIP ボタンを表示しない', () => {
    localStorage.setItem('focuslog-pip-enabled', JSON.stringify(true));
    server.use(workspaceHandler);
    installPip();
    renderTimerPanel();

    expect(screen.queryByRole('button', { name: 'PIPで表示' })).not.toBeInTheDocument();
  });

  it('PIP: 設定 ON・対応ブラウザ・running で PIP ボタンを表示し、クリックで PIP が開く', async () => {
    const user = userEvent.setup();
    localStorage.setItem('focuslog-pip-enabled', JSON.stringify(true));
    server.use(workspaceHandler);
    const requestWindow = installPip();
    renderTimerPanel();

    await user.type(screen.getByLabelText('作業内容'), '集中作業');
    await user.click(screen.getByRole('button', { name: '開始' }));

    const pipButton = await screen.findByRole('button', { name: 'PIPで表示' });
    await user.click(pipButton);

    expect(requestWindow).toHaveBeenCalledTimes(1);
    // PIP を開いたらボタンは消える
    await waitFor(() => {
      expect(screen.queryByRole('button', { name: 'PIPで表示' })).not.toBeInTheDocument();
    });
  });

  it('POST 失敗時はエラーを表示し、再試行で保存できる(計測値を失わない)', async () => {
    const user = userEvent.setup();
    let attempt = 0;
    let captured: Record<string, unknown> | null = null;
    server.use(
      workspaceHandler,
      http.post('/api/entries', async ({ request }) => {
        attempt += 1;
        if (attempt === 1) {
          return HttpResponse.json({ error: 'Server error' }, { status: 500 });
        }
        captured = (await request.json()) as Record<string, unknown>;
        return HttpResponse.json({ entry: { id: 'new' } }, { status: 201 });
      }),
    );
    renderTimerPanel();

    await user.type(screen.getByLabelText('作業内容'), '失敗するタスク');
    await user.click(screen.getByRole('button', { name: '開始' }));
    await user.click(screen.getByRole('button', { name: '停止' }));

    // 失敗時: エラー Alert が表示される(ストアはリセット済みでもペイロードは保持)
    expect(await screen.findByText(/エントリの保存に失敗しました/)).toBeInTheDocument();

    // 再試行で同じペイロードが POST される
    await user.click(screen.getByRole('button', { name: '再試行' }));
    await waitFor(() => {
      expect(captured).not.toBeNull();
    });
    expect(captured).toMatchObject({ description: '失敗するタスク', workspaceId: 'ws1' });
    // 成功したら Alert は消える
    await waitFor(() => {
      expect(screen.queryByText(/エントリの保存に失敗しました/)).not.toBeInTheDocument();
    });
  });
});
