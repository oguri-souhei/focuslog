import { beforeEach, describe, expect, it } from 'vitest';
import { resetNavigationMocks, refreshMock } from '@/../tests/mocks/next-navigation';
import { AdminUsersList, type AdminUser } from '@/features/admin/components/AdminUsersList';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/../tests/mocks/server';

const users: AdminUser[] = [
  {
    id: 'admin-1',
    email: 'admin@example.com',
    name: '管理者',
    systemRole: 'admin',
    suspendedAt: null,
    createdAt: new Date('2026-01-01'),
  },
  {
    id: 'user-1',
    email: 'taro@example.com',
    name: '田中太郎',
    systemRole: 'user',
    suspendedAt: null,
    createdAt: new Date('2026-02-01'),
  },
  {
    id: 'user-2',
    email: 'hanako@example.com',
    name: '佐藤花子',
    systemRole: 'user',
    suspendedAt: new Date('2026-03-01'),
    createdAt: new Date('2026-02-15'),
  },
];

describe('AdminUsersList', () => {
  beforeEach(() => {
    resetNavigationMocks();
  });

  it('ユーザー一覧が表示される', () => {
    render(<AdminUsersList users={users} currentUserId="admin-1" />);

    expect(screen.getByText('管理者')).toBeInTheDocument();
    expect(screen.getByText('田中太郎')).toBeInTheDocument();
    expect(screen.getByText('taro@example.com')).toBeInTheDocument();
    // 状態 Chip(停止中のユーザーは 1 人)
    expect(screen.getByText('停止中')).toBeInTheDocument();
    expect(screen.getAllByText('有効')).toHaveLength(2);
  });

  it('検索で名前・メールが絞り込まれる', async () => {
    const user = userEvent.setup();
    render(<AdminUsersList users={users} currentUserId="admin-1" />);

    const searchField = screen.getByLabelText('名前・メールで検索');

    // 名前で絞り込み
    await user.type(searchField, '田中');
    expect(screen.getByText('田中太郎')).toBeInTheDocument();
    expect(screen.queryByText('佐藤花子')).not.toBeInTheDocument();

    // メールでも絞り込める
    await user.clear(searchField);
    await user.type(searchField, 'hanako');
    expect(screen.getByText('佐藤花子')).toBeInTheDocument();
    expect(screen.queryByText('田中太郎')).not.toBeInTheDocument();
  });

  it('停止ボタン → 確認ダイアログ → PATCH が飛んで refresh される', async () => {
    const user = userEvent.setup();
    // MSW でリクエストの中身(URL パラメータと body)までキャプチャして検証する
    let captured: { id?: string; body?: unknown } = {};
    server.use(
      http.patch('/api/admin/users/:id', async ({ params, request }) => {
        captured = { id: params.id as string, body: await request.json() };
        return HttpResponse.json({ user: { id: params.id, suspendedAt: '2026-06-11T00:00:00Z' } });
      }),
    );

    render(<AdminUsersList users={users} currentUserId="admin-1" />);

    // 田中太郎 の行の停止ボタンを押す
    const row = screen.getByText('田中太郎').closest('tr')!;
    await user.click(within(row).getByRole('button', { name: '停止' }));

    // 確認ダイアログで実行
    expect(await screen.findByText(/田中太郎 さんのアカウントを停止しますか/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '停止する' }));

    await waitFor(() => {
      expect(captured.id).toBe('user-1');
    });
    expect(captured.body).toEqual({ action: 'suspend' });
    expect(refreshMock).toHaveBeenCalled();
  });

  it('停止中ユーザーは復元ボタンで restore が飛ぶ', async () => {
    const user = userEvent.setup();
    let captured: { id?: string; body?: unknown } = {};
    server.use(
      http.patch('/api/admin/users/:id', async ({ params, request }) => {
        captured = { id: params.id as string, body: await request.json() };
        return HttpResponse.json({ user: { id: params.id, suspendedAt: null } });
      }),
    );

    render(<AdminUsersList users={users} currentUserId="admin-1" />);

    const row = screen.getByText('佐藤花子').closest('tr')!;
    await user.click(within(row).getByRole('button', { name: '復元' }));
    await user.click(await screen.findByRole('button', { name: '復元する' }));

    await waitFor(() => {
      expect(captured.id).toBe('user-2');
    });
    expect(captured.body).toEqual({ action: 'restore' });
  });

  it('自分自身の停止ボタンは無効化されている', () => {
    render(<AdminUsersList users={users} currentUserId="admin-1" />);

    const row = screen.getByText('管理者').closest('tr')!;
    expect(within(row).getByRole('button', { name: '停止' })).toBeDisabled();
    // 他のユーザーの停止ボタンは押せる
    const otherRow = screen.getByText('田中太郎').closest('tr')!;
    expect(within(otherRow).getByRole('button', { name: '停止' })).toBeEnabled();
  });

  it('PATCH 失敗時はエラーメッセージを表示して refresh しない', async () => {
    const user = userEvent.setup();
    server.use(
      http.patch(
        '/api/admin/users/:id',
        () => new HttpResponse(JSON.stringify({ error: 'Internal server error' }), { status: 500 }),
      ),
    );

    render(<AdminUsersList users={users} currentUserId="admin-1" />);

    const row = screen.getByText('田中太郎').closest('tr')!;
    await user.click(within(row).getByRole('button', { name: '停止' }));
    await user.click(await screen.findByRole('button', { name: '停止する' }));

    expect(await screen.findByText(/操作に失敗しました/)).toBeInTheDocument();
    expect(refreshMock).not.toHaveBeenCalled();
  });
});
