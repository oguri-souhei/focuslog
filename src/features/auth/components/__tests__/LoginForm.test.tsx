import { beforeEach, describe, expect, it } from 'vitest';
import { resetNavigationMocks, pushMock } from '@/../tests/mocks/next-navigation';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/../tests/mocks/server';

describe('LoginForm', () => {
  beforeEach(() => {
    resetNavigationMocks();
  });

  it('初期表示', () => {
    render(<LoginForm />);

    expect(screen.getByLabelText('メールアドレス')).toBeInTheDocument();
    expect(screen.getByLabelText('パスワード')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'ログイン' })).toBeInTheDocument();
  });

  it('ログインのテスト', async () => {
    // NOTE: ユーザーイベント。fireEvent は使わない！
    const user = userEvent.setup();

    /**
     * NOTE: MSW（mock service worker）の設定
     * サービスワーカーレベルでリクエストをインターセプトするモック（要はブラウザの前段にあるプロキシ）
     * MSWを使うことで以下のメリットを享受
     * - 本当のリクエストにより近い挙動を検証できる
     * - クライアント（fetch/axios) に左右されない
     */
    server.use(
      http.post('/api/auth/login', () => {
        return HttpResponse.json({ user: { id: '1', email: 'a@b.co', name: 'A' } });
      }),
    );

    render(<LoginForm />);

    await user.type(screen.getByLabelText('メールアドレス'), 'a@b.co');
    await user.type(screen.getByLabelText('パスワード'), 'password');
    await user.click(screen.getByRole('button', { name: 'ログイン' }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/');
    });
  });

  describe('バリデーション', () => {
    it('パスワードが８文字より少ない', async () => {
      // NOTE: ユーザーイベント
      const user = userEvent.setup();
      // NOTE: MSWの設定
      server.use(
        http.post('/api/auth/login', () => {
          return HttpResponse.json({ user: { id: '1', email: 'a@b.co', name: 'A' } });
        }),
      );

      render(<LoginForm />);

      await user.type(screen.getByLabelText('メールアドレス'), 'a@b.co');
      await user.type(screen.getByLabelText('パスワード'), 'passwor');
      await user.click(screen.getByRole('button', { name: 'ログイン' }));

      expect(await screen.findByText('パスワードは8文字以上')).toBeInTheDocument();
    });

    it('空送信時にエラーメッセージが表示される', async () => {
      const user = userEvent.setup();
      render(<LoginForm />);

      await user.click(screen.getByRole('button', { name: /ログイン/ }));

      // helperText で表示されるバリデーションエラー
      expect(await screen.findByText(/メールアドレスの形式/)).toBeInTheDocument();
      expect(await screen.findByText(/パスワードは8文字以上/)).toBeInTheDocument();
    });

    it('バリデーションエラー時は API を叩かない', async () => {
      const user = userEvent.setup();
      let called = false;
      server.use(
        http.post('/api/auth/login', () => {
          called = true;
          return HttpResponse.json({});
        }),
      );
      render(<LoginForm />);
      await user.click(screen.getByRole('button', { name: /ログイン/ }));
      // 少し待ってから確認
      await new Promise((r) => setTimeout(r, 100));
      expect(called).toBe(false);
    });
  });

  // ===== 異常系 =====
  describe('異常系', () => {
    it('401 で「メールアドレスまたはパスワードが不正です」を表示', async () => {
      const user = userEvent.setup();
      server.use(
        http.post(
          '/api/auth/login',
          () => new HttpResponse(JSON.stringify({ error: 'Invalid' }), { status: 401 }),
        ),
      );
      render(<LoginForm />);

      await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
      await user.type(screen.getByLabelText(/パスワード/), 'password123');
      await user.click(screen.getByRole('button', { name: /ログイン/ }));

      expect(await screen.findByText(/メールアドレスまたはパスワードが不正/)).toBeInTheDocument();
      expect(pushMock).not.toHaveBeenCalled();
    });

    it('403 で「アカウントが停止されています」を表示', async () => {
      const user = userEvent.setup();
      server.use(
        http.post(
          '/api/auth/login',
          () => new HttpResponse(JSON.stringify({ error: 'Account suspended' }), { status: 403 }),
        ),
      );
      render(<LoginForm />);

      await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
      await user.type(screen.getByLabelText(/パスワード/), 'password123');
      await user.click(screen.getByRole('button', { name: /ログイン/ }));

      expect(await screen.findByText(/アカウントが停止されています/)).toBeInTheDocument();
      expect(pushMock).not.toHaveBeenCalled();
    });

    it('400 で「入力内容を確認してください」を表示', async () => {
      const user = userEvent.setup();
      server.use(
        http.post(
          '/api/auth/login',
          () => new HttpResponse(JSON.stringify({ error: 'Invalid' }), { status: 400 }),
        ),
      );
      render(<LoginForm />);

      await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
      await user.type(screen.getByLabelText(/パスワード/), 'password123');
      await user.click(screen.getByRole('button', { name: /ログイン/ }));

      expect(await screen.findByText(/入力内容を確認してください/)).toBeInTheDocument();
    });

    it('500 で汎用エラーを表示', async () => {
      const user = userEvent.setup();
      server.use(
        http.post('/api/auth/login', () => new HttpResponse('Server error', { status: 500 })),
      );
      render(<LoginForm />);

      await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
      await user.type(screen.getByLabelText(/パスワード/), 'password123');
      await user.click(screen.getByRole('button', { name: /ログイン/ }));

      expect(await screen.findByText(/認証に失敗しました/)).toBeInTheDocument();
    });

    it('ネットワークエラーで汎用エラーを表示', async () => {
      const user = userEvent.setup();
      server.use(http.post('/api/auth/login', () => HttpResponse.error()));
      render(<LoginForm />);

      await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
      await user.type(screen.getByLabelText(/パスワード/), 'password123');
      await user.click(screen.getByRole('button', { name: /ログイン/ }));

      expect(await screen.findByText(/エラーが発生しました/)).toBeInTheDocument();
    });
  });
});
