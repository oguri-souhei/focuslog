import { beforeEach, describe, expect, it } from 'vitest';
import { resetNavigationMocks, pushMock } from '@/../tests/mocks/next-navigation';
import { SignupForm } from '@/features/auth/components/SignupForm';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/../tests/mocks/server';

describe('SignupForm', () => {
  beforeEach(() => {
    resetNavigationMocks();
  });

  it('初期表示', () => {
    render(<SignupForm />);

    expect(screen.getByLabelText(/名前/)).toBeInTheDocument();
    expect(screen.getByLabelText(/メールアドレス/)).toBeInTheDocument();
    expect(screen.getByLabelText(/パスワード/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /登録する/ })).toBeInTheDocument();
  });

  it('正常系', async () => {
    server.use(
      http.post('/api/auth/signup', () => {
        return HttpResponse.json({ user: { id: '1', name: 'A', email: 'a@b.co' } });
      }),
    );
    const user = userEvent.setup();

    render(<SignupForm />);

    await user.type(screen.getByLabelText(/名前/), 'A');
    await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
    await user.type(screen.getByLabelText(/パスワード/), 'password');
    await user.click(screen.getByRole('button', { name: '登録する' }));

    await waitFor(() => {
      expect(pushMock).toHaveBeenCalledWith('/login?registered=1');
    });
  });

  it('未入力で送信するとバリデーションエラーを表示して送信しない', async () => {
    const user = userEvent.setup();

    render(<SignupForm />);

    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(await screen.findByText('名前を入力してください')).toBeInTheDocument();
    expect(screen.getByText('メールアドレスの形式が正しくありません')).toBeInTheDocument();
    expect(screen.getByText('パスワードは8文字以上で入力してください')).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('パスワードが8文字未満の場合はエラーを表示して送信しない', async () => {
    const user = userEvent.setup();

    render(<SignupForm />);

    await user.type(screen.getByLabelText(/名前/), 'A');
    await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
    await user.type(screen.getByLabelText(/パスワード/), 'short12'); // 7文字
    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(await screen.findByText('パスワードは8文字以上で入力してください')).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('メールアドレスが登録済み(409)の場合はエラーを表示する', async () => {
    server.use(
      http.post('/api/auth/signup', () => {
        return HttpResponse.json({ error: 'conflict' }, { status: 409 });
      }),
    );
    const user = userEvent.setup();

    render(<SignupForm />);

    await user.type(screen.getByLabelText(/名前/), 'A');
    await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
    await user.type(screen.getByLabelText(/パスワード/), 'password');
    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(await screen.findByText('このメールアドレスは既に登録されています')).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('サーバーが400を返した場合はエラーを表示する', async () => {
    server.use(
      http.post('/api/auth/signup', () => {
        return HttpResponse.json({ error: 'bad request' }, { status: 400 });
      }),
    );
    const user = userEvent.setup();

    render(<SignupForm />);

    await user.type(screen.getByLabelText(/名前/), 'A');
    await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
    await user.type(screen.getByLabelText(/パスワード/), 'password');
    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(await screen.findByText('入力内容を確認してください')).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('サーバーが500を返した場合はエラーを表示する', async () => {
    server.use(
      http.post('/api/auth/signup', () => {
        return HttpResponse.json({ error: 'internal' }, { status: 500 });
      }),
    );
    const user = userEvent.setup();

    render(<SignupForm />);

    await user.type(screen.getByLabelText(/名前/), 'A');
    await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
    await user.type(screen.getByLabelText(/パスワード/), 'password');
    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(
      await screen.findByText('登録に失敗しました。しばらく経ってからお試しください'),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });

  it('ネットワークエラーの場合はエラーを表示する', async () => {
    server.use(
      http.post('/api/auth/signup', () => {
        return HttpResponse.error();
      }),
    );
    const user = userEvent.setup();

    render(<SignupForm />);

    await user.type(screen.getByLabelText(/名前/), 'A');
    await user.type(screen.getByLabelText(/メールアドレス/), 'a@b.co');
    await user.type(screen.getByLabelText(/パスワード/), 'password');
    await user.click(screen.getByRole('button', { name: '登録する' }));

    expect(
      await screen.findByText('エラーが発生しました。システム管理者に問い合わせください。'),
    ).toBeInTheDocument();
    expect(pushMock).not.toHaveBeenCalled();
  });
});
