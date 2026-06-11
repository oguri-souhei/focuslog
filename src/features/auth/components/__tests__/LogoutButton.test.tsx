import { beforeEach, describe, expect, it } from 'vitest';
import { resetNavigationMocks, pushMock } from '@/../tests/mocks/next-navigation';
import { LogoutButton } from '@/features/auth/components/LogoutButton';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse, delay } from 'msw';
import { server } from '@/../tests/mocks/server';

describe('LogoutButton', () => {
  beforeEach(() => {
    resetNavigationMocks();
  });

  it('初期表示', () => {
    render(<LogoutButton />);

    expect(screen.getByRole('button', { name: 'ログアウト' })).toBeInTheDocument();
  });

  it('クリックで logout API を呼び、ログイン画面へ遷移する', async () => {
    const user = userEvent.setup();
    let called = false;
    server.use(
      http.post('/api/auth/logout', () => {
        called = true;
        return HttpResponse.json({ ok: true });
      }),
    );

    render(<LogoutButton />);

    await user.click(screen.getByRole('button', { name: 'ログアウト' }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/login');
    });
    expect(called).toBe(true);
  });

  it('送信中はボタンが無効化される', async () => {
    const user = userEvent.setup();
    server.use(
      http.post('/api/auth/logout', async () => {
        await delay(100);
        return HttpResponse.json({ ok: true });
      }),
    );

    render(<LogoutButton />);

    await user.click(screen.getByRole('button', { name: 'ログアウト' }));

    // 二重リクエスト防止: レスポンス待ちの間は無効化される
    expect(screen.getByRole('button', { name: 'ログアウト中…' })).toBeDisabled();

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/login');
    });
  });

  it('API がエラーでもログイン画面へ遷移する', async () => {
    const user = userEvent.setup();
    server.use(http.post('/api/auth/logout', () => HttpResponse.error()));

    render(<LogoutButton />);

    await user.click(screen.getByRole('button', { name: 'ログアウト' }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/login');
    });
  });
});
