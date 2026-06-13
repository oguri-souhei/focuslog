import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { server } from '@/../tests/mocks/server';
import { ObsidianIntegrationPanel } from '@/features/obsidian/components/ObsidianIntegrationPanel';

function renderWithClient(ui: React.ReactElement) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

const CONFIG_RESPONSE = {
  config: { vaultPath: '/vault', dailyNoteFolder: 'Daily', dateFormat: 'yyyy-MM-dd' },
  projects: [
    { id: 'p1', name: '仕事', obsidianKey: '仕事時間' },
    { id: 'p2', name: '勉強', obsidianKey: null },
  ],
};

describe('ObsidianIntegrationPanel', () => {
  beforeEach(() => {
    server.use(
      http.get('/api/workspaces/current', () =>
        HttpResponse.json({ workspace: { id: 'ws1', name: '個人用', role: 'owner' } }),
      ),
      http.get('/api/obsidian/config', () => HttpResponse.json(CONFIG_RESPONSE)),
    );
  });

  it('既存の設定とプロジェクトのマッピングを表示する', async () => {
    renderWithClient(<ObsidianIntegrationPanel />);

    // Vault パスがフォームに反映される
    expect(await screen.findByDisplayValue('/vault')).toBeInTheDocument();
    // プロジェクト名と現在のキーが表示される
    expect(screen.getByText('仕事')).toBeInTheDocument();
    expect(screen.getByText('勉強')).toBeInTheDocument();
    expect(screen.getByDisplayValue('仕事時間')).toBeInTheDocument();
  });

  it('保存すると PUT /api/obsidian/config に設定とマッピングを送る', async () => {
    const user = userEvent.setup();

    let captured: unknown = null;
    server.use(
      http.put('/api/obsidian/config', async ({ request }) => {
        captured = await request.json();
        return HttpResponse.json(CONFIG_RESPONSE);
      }),
    );

    renderWithClient(<ObsidianIntegrationPanel />);
    await screen.findByDisplayValue('/vault');

    await user.click(screen.getByRole('button', { name: '保存' }));

    await waitFor(() => {
      expect(captured).toEqual({
        workspaceId: 'ws1',
        vaultPath: '/vault',
        dailyNoteFolder: 'Daily',
        dateFormat: 'yyyy-MM-dd',
        // null のキーは空文字として送られる
        mappings: [
          { projectId: 'p1', obsidianKey: '仕事時間' },
          { projectId: 'p2', obsidianKey: '' },
        ],
      });
    });
  });

  it('書き出すと POST /api/obsidian/sync が飛び、結果を表示する', async () => {
    const user = userEvent.setup();

    let captured: { workspaceId?: string; date?: string } = {};
    server.use(
      http.post('/api/obsidian/sync', async ({ request }) => {
        captured = (await request.json()) as typeof captured;
        return HttpResponse.json({
          filePath: '/vault/Daily/2026-06-13.md',
          created: true,
          written: [{ key: '仕事時間', hours: 8 }],
        });
      }),
    );

    renderWithClient(<ObsidianIntegrationPanel />);
    await screen.findByDisplayValue('/vault');

    await user.click(screen.getByRole('button', { name: '書き出す' }));

    await waitFor(() => {
      expect(captured.workspaceId).toBe('ws1');
      expect(captured.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    // 書き込んだキーと時間が表示される
    expect(await screen.findByText(/仕事時間 8h/)).toBeInTheDocument();
  });
});
