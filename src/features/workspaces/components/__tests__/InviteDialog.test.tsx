import { describe, expect, it } from 'vitest';
import { InviteDialog } from '@/features/workspaces/components/InviteDialog';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { server } from '@/../tests/mocks/server';

describe('InviteDialog', () => {
  it('ロールを選んで発行すると POST が飛び招待 URL が表示される', async () => {
    const user = userEvent.setup();

    let requestBody: unknown;
    server.use(
      http.post('/api/workspaces/w1/invites', async ({ request }) => {
        requestBody = await request.json();
        return HttpResponse.json(
          {
            inviteUrl: 'http://localhost:3000/invite/abc123',
            expiresAt: '2026-06-18T00:00:00.000Z',
          },
          { status: 201 },
        );
      }),
    );

    render(<InviteDialog workspaceId="w1" />);

    await user.click(screen.getByRole('button', { name: '招待リンク発行' }));

    // MUI の Select はコンボボックスとして開き、option を選択する
    await user.click(screen.getByLabelText('ロール'));
    await user.click(screen.getByRole('option', { name: 'editor' }));
    await user.click(screen.getByRole('button', { name: '発行する' }));

    // 発行された URL が表示される
    expect(
      await screen.findByDisplayValue('http://localhost:3000/invite/abc123'),
    ).toBeInTheDocument();
    expect(requestBody).toEqual({ role: 'editor' });
  });

  it('コピーボタンで URL がクリップボードに書き込まれる', async () => {
    // NOTE: userEvent.setup() が navigator.clipboard をスタブするので
    // jsdom でもクリップボード API のテストができる
    const user = userEvent.setup();

    server.use(
      http.post('/api/workspaces/w1/invites', () =>
        HttpResponse.json(
          {
            inviteUrl: 'http://localhost:3000/invite/abc123',
            expiresAt: '2026-06-18T00:00:00.000Z',
          },
          { status: 201 },
        ),
      ),
    );

    render(<InviteDialog workspaceId="w1" />);

    await user.click(screen.getByRole('button', { name: '招待リンク発行' }));
    await user.click(screen.getByRole('button', { name: '発行する' }));
    await screen.findByDisplayValue('http://localhost:3000/invite/abc123');

    await user.click(screen.getByRole('button', { name: 'コピー' }));

    expect(await screen.findByRole('button', { name: 'コピーしました' })).toBeInTheDocument();
    expect(await navigator.clipboard.readText()).toBe('http://localhost:3000/invite/abc123');
  });

  it('発行に失敗するとエラーメッセージを表示する', async () => {
    const user = userEvent.setup();

    server.use(
      http.post(
        '/api/workspaces/w1/invites',
        () => new HttpResponse(JSON.stringify({ error: 'Forbidden' }), { status: 403 }),
      ),
    );

    render(<InviteDialog workspaceId="w1" />);

    await user.click(screen.getByRole('button', { name: '招待リンク発行' }));
    await user.click(screen.getByRole('button', { name: '発行する' }));

    expect(await screen.findByText('招待リンクの発行に失敗しました')).toBeInTheDocument();
  });
});
