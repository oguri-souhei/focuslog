import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { server } from '@/../tests/mocks/server';
import { EditEntryDialog } from '@/features/entries/components/EditEntryDialog';
import type { Entry } from '@/features/entries/hooks/useEntries';

// テストごとに新しい QueryClient を作る(キャッシュの持ち越し防止 + retry 無効で失敗を即検知)
function renderWithQuery(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

// startedAt は 'Z' なしのローカル時刻(datetime-local への変換がタイムゾーンに依存しないように)
const mockEntry: Entry = {
  id: 'e1',
  startedAt: '2026-06-10T10:00:00',
  stoppedAt: '2026-06-10T11:00:00',
  totalMs: 3600000,
  description: '設計レビュー',
  project: null,
};

// datetime-local 入力は userEvent.type が不安定なため fireEvent.change で値をセットする
function setInputValue(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

describe('EditEntryDialog', () => {
  // ダイアログはプロジェクト選択のため現在ワークスペースを取得する(/api/projects は handlers.ts に既定義)
  beforeEach(() => {
    server.use(
      http.get('/api/workspaces/current', () =>
        HttpResponse.json({ workspace: { id: 'ws1', name: '個人', role: 'owner' } }),
      ),
    );
  });

  it('対象エントリの開始・終了時刻が初期値として表示される', () => {
    renderWithQuery(<EditEntryDialog open onClose={() => {}} entry={mockEntry} />);

    expect(screen.getByRole('heading', { name: 'エントリを編集' })).toBeInTheDocument();
    expect(screen.getByLabelText('開始時刻')).toHaveValue('2026-06-10T10:00');
    expect(screen.getByLabelText('終了時刻')).toHaveValue('2026-06-10T11:00');
  });

  it('保存すると PATCH /api/entries/[id] に ISO 8601 へ変換した時刻を送信し、ダイアログを閉じる', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    let requestBody: unknown = null;
    server.use(
      http.patch('/api/entries/e1', async ({ request }) => {
        requestBody = await request.json();
        return HttpResponse.json({ entry: { ...mockEntry } });
      }),
    );

    renderWithQuery(<EditEntryDialog open onClose={onClose} entry={mockEntry} />);

    setInputValue('開始時刻', '2026-06-10T09:30');
    setInputValue('終了時刻', '2026-06-10T11:30');
    await user.click(screen.getByRole('button', { name: '保存' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    // datetime-local(ローカル時刻)→ ISO 8601(UTC)に変換されて送信される。
    // project / description は未変更でも送信される(projectId は未分類=null)
    expect(requestBody).toEqual({
      startedAt: new Date('2026-06-10T09:30').toISOString(),
      stoppedAt: new Date('2026-06-10T11:30').toISOString(),
      projectId: null,
      description: '設計レビュー',
    });
  });

  it('プロジェクトと作業内容を変更して送信できる', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    let requestBody: unknown = null;
    server.use(
      http.patch('/api/entries/e1', async ({ request }) => {
        requestBody = await request.json();
        return HttpResponse.json({ entry: { ...mockEntry } });
      }),
    );

    renderWithQuery(<EditEntryDialog open onClose={onClose} entry={mockEntry} />);

    // プロジェクトを選択(MUI Select はクリックで listbox を開く)
    await user.click(await screen.findByLabelText('プロジェクト'));
    await user.click(await screen.findByRole('option', { name: '学習' }));
    // 作業内容を変更
    setInputValue('作業内容', '設計レビュー(改訂)');
    await user.click(screen.getByRole('button', { name: '保存' }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(requestBody).toMatchObject({ projectId: 'p1', description: '設計レビュー(改訂)' });
  });

  it('終了時刻が開始時刻以前の場合はバリデーションエラーを表示し、送信しない', async () => {
    // NOTE: MSW は onUnhandledRequest: 'error' なので、誤って送信されればテストが失敗する
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithQuery(<EditEntryDialog open onClose={onClose} entry={mockEntry} />);

    setInputValue('終了時刻', '2026-06-10T09:00');
    await user.click(screen.getByRole('button', { name: '保存' }));

    expect(await screen.findByText('終了時刻は開始時刻より後にしてください')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('サーバーエラー時はエラーメッセージを表示し、ダイアログを閉じない', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    server.use(http.patch('/api/entries/e1', () => new HttpResponse(null, { status: 500 })));

    renderWithQuery(<EditEntryDialog open onClose={onClose} entry={mockEntry} />);

    await user.click(screen.getByRole('button', { name: '保存' }));

    expect(
      await screen.findByText('保存に失敗しました。時間をおいて再度お試しください'),
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
