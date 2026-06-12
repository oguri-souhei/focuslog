import { beforeEach, describe, expect, it } from 'vitest';
import { resetNavigationMocks, refreshMock } from '@/../tests/mocks/next-navigation';
import { CreateWorkspaceDialog } from '@/features/workspaces/components/CreateWorkspaceDialog';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/../tests/mocks/server';

describe('CreateWorkspaceDialog', () => {
  beforeEach(() => {
    resetNavigationMocks();
  });

  it('初期表示はボタンのみでダイアログは閉じている', () => {
    render(<CreateWorkspaceDialog />);

    expect(screen.getByRole('button', { name: '+ 新規作成' })).toBeInTheDocument();
    expect(screen.queryByText('ワークスペースを作成')).not.toBeInTheDocument();
  });

  it('名前を入力して作成すると POST が飛び router.refresh() が呼ばれる', async () => {
    const user = userEvent.setup();

    let requestBody: unknown;
    server.use(
      http.post('/api/workspaces', async ({ request }) => {
        requestBody = await request.json();
        return HttpResponse.json({ workspace: { id: 'w1', name: 'チーム開発' } }, { status: 201 });
      }),
    );

    render(<CreateWorkspaceDialog />);

    await user.click(screen.getByRole('button', { name: '+ 新規作成' }));
    await user.type(screen.getByLabelText('ワークスペース名'), 'チーム開発');
    await user.click(screen.getByRole('button', { name: '作成' }));

    await waitFor(() => {
      // NOTE: RSC が描画する一覧はクライアントキャッシュを持たないので、
      // 成功時は router.refresh() でサーバー再レンダリングを要求するのが正解
      expect(refreshMock).toHaveBeenCalled();
    });
    expect(requestBody).toEqual({ name: 'チーム開発' });

    // 成功後はダイアログが閉じる
    await waitFor(() => {
      expect(screen.queryByText('ワークスペースを作成')).not.toBeInTheDocument();
    });
  });

  it('空のまま送信するとバリデーションエラーを表示し API を叩かない', async () => {
    const user = userEvent.setup();

    let called = false;
    server.use(
      http.post('/api/workspaces', () => {
        called = true;
        return HttpResponse.json({});
      }),
    );

    render(<CreateWorkspaceDialog />);

    await user.click(screen.getByRole('button', { name: '+ 新規作成' }));
    await user.click(screen.getByRole('button', { name: '作成' }));

    expect(await screen.findByText('ワークスペース名を入力してください')).toBeInTheDocument();
    expect(called).toBe(false);
    expect(refreshMock).not.toHaveBeenCalled();
  });

  it('500 でエラーメッセージを表示する', async () => {
    const user = userEvent.setup();

    server.use(
      http.post('/api/workspaces', () => new HttpResponse('Server error', { status: 500 })),
    );

    render(<CreateWorkspaceDialog />);

    await user.click(screen.getByRole('button', { name: '+ 新規作成' }));
    await user.type(screen.getByLabelText('ワークスペース名'), 'チーム開発');
    await user.click(screen.getByRole('button', { name: '作成' }));

    expect(await screen.findByText('ワークスペースの作成に失敗しました')).toBeInTheDocument();
    expect(refreshMock).not.toHaveBeenCalled();
  });
});
