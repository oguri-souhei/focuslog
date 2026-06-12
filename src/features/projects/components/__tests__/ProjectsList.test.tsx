import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { server } from '@/../tests/mocks/server';
import { ProjectsList } from '@/features/projects/components/ProjectsList';

// TanStack Query を使うコンポーネントなので QueryClientProvider でラップして描画する
// (retry: false でエラー時のリトライ待ちをなくしテストを安定させる)
function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('ProjectsList', () => {
  beforeEach(() => {
    // useCurrentWorkspace が叩くエンドポイント(デフォルトハンドラに無いため登録)
    server.use(
      http.get('/api/workspaces/current', () =>
        HttpResponse.json({ workspace: { id: 'ws1', name: '個人用', role: 'owner' } }),
      ),
    );
  });

  it('プロジェクト一覧を表示する', async () => {
    renderWithClient(<ProjectsList />);

    // デフォルトハンドラ(tests/mocks/handlers.ts)が返す2件が表示される
    expect(await screen.findByText('学習')).toBeInTheDocument();
    expect(screen.getByText('業務')).toBeInTheDocument();
  });

  it('作成ダイアログから POST /api/projects が飛ぶ', async () => {
    const user = userEvent.setup();

    // POST されたボディをキャプチャして検証する
    let captured: unknown = null;
    server.use(
      http.post('/api/projects', async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json(
          { project: { id: 'new', ...(captured as object) } },
          { status: 201 },
        );
      }),
    );

    renderWithClient(<ProjectsList />);

    // ワークスペース取得が完了するとボタンが有効になる
    const createButton = await screen.findByRole('button', { name: '+ 新規作成' });
    await waitFor(() => expect(createButton).toBeEnabled());
    await user.click(createButton);

    await user.type(screen.getByLabelText('プロジェクト名'), '新プロジェクト');
    await user.click(screen.getByRole('button', { name: '作成' }));

    // デフォルトカラー(パレット先頭)と現在のワークスペース ID が付与される
    await waitFor(() => {
      expect(captured).toEqual({
        name: '新プロジェクト',
        color: '#3b82f6',
        workspaceId: 'ws1',
      });
    });

    // 成功後はダイアログが閉じる
    await waitFor(() => {
      expect(screen.queryByLabelText('プロジェクト名')).not.toBeInTheDocument();
    });
  });

  it('名前が空のまま送信するとバリデーションエラーを表示し POST しない', async () => {
    const user = userEvent.setup();

    let called = false;
    server.use(
      http.post('/api/projects', () => {
        called = true;
        return HttpResponse.json({}, { status: 201 });
      }),
    );

    renderWithClient(<ProjectsList />);

    const createButton = await screen.findByRole('button', { name: '+ 新規作成' });
    await waitFor(() => expect(createButton).toBeEnabled());
    await user.click(createButton);

    await user.click(screen.getByRole('button', { name: '作成' }));

    expect(await screen.findByText('プロジェクト名を入力してください')).toBeInTheDocument();
    expect(called).toBe(false);
  });
});
