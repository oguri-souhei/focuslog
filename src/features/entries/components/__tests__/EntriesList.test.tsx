import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { server } from '@/../tests/mocks/server';
import { EntriesList } from '@/features/entries/components/EntriesList';

// テストごとに新しい QueryClient を作る(キャッシュの持ち越し防止 + retry 無効で失敗を即検知)
function renderWithQuery(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

// startedAt は 'Z' なしのローカル時刻(日別グルーピングがタイムゾーンに依存しないように)
const mockEntries = [
  {
    id: 'e1',
    startedAt: '2026-06-10T10:00:00',
    stoppedAt: '2026-06-10T11:00:00',
    totalMs: 3600000, // 1時間
    description: '設計レビュー',
    project: { id: 'p1', name: '学習', color: '#3b82f6' },
  },
  {
    id: 'e2',
    startedAt: '2026-06-10T09:00:00',
    stoppedAt: '2026-06-10T09:30:00',
    totalMs: 1800000, // 30分
    description: null,
    project: null,
  },
  {
    id: 'e3',
    startedAt: '2026-06-09T15:00:00',
    stoppedAt: '2026-06-09T16:00:00',
    totalMs: 3600000,
    description: '実装',
    project: { id: 'p2', name: '業務', color: '#10b981' },
  },
];

describe('EntriesList', () => {
  it('エントリ一覧と日別ヘッダー(日付・日合計)が表示される', async () => {
    server.use(
      http.get('/api/entries', () => HttpResponse.json({ entries: mockEntries, nextCursor: null })),
    );

    renderWithQuery(<EntriesList />);

    // エントリカード(description / プロジェクト名 / 時間)
    // プロジェクト名と計測時間は別要素(左:内容/右:等幅の時間)に分かれている
    expect(await screen.findByText('設計レビュー')).toBeInTheDocument();
    expect(screen.getByText('(無題)')).toBeInTheDocument();
    expect(screen.getByText('学習')).toBeInTheDocument();
    expect(screen.getByText('未分類')).toBeInTheDocument();
    // 01:00:00 は e1(学習)と e3(業務)の2件に出るため getAllByText で確認
    expect(screen.getAllByText('01:00:00').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('00:30:00')).toBeInTheDocument();

    // 日別ヘッダー(2日分)と日合計(6/10 = 1時間 + 30分)
    expect(screen.getByRole('heading', { name: '2026年6月10日' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '2026年6月9日' })).toBeInTheDocument();
    expect(screen.getByText('合計 01:30:00')).toBeInTheDocument();
  });

  it('エントリが0件の場合はメッセージを表示する', async () => {
    server.use(
      http.get('/api/entries', () => HttpResponse.json({ entries: [], nextCursor: null })),
    );

    renderWithQuery(<EntriesList />);

    expect(await screen.findByText('まだ記録がありません')).toBeInTheDocument();
  });

  it('「もっと見る」で次ページを cursor 付きで取得して追記する', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('/api/entries', ({ request }) => {
        const cursor = new URL(request.url).searchParams.get('cursor');
        // 2ページ目(cursor 指定あり)
        if (cursor === 'e2') {
          return HttpResponse.json({ entries: [mockEntries[2]], nextCursor: null });
        }
        // 1ページ目
        return HttpResponse.json({ entries: mockEntries.slice(0, 2), nextCursor: 'e2' });
      }),
    );

    renderWithQuery(<EntriesList />);

    // 1ページ目: e3 はまだ表示されない
    expect(await screen.findByText('設計レビュー')).toBeInTheDocument();
    expect(screen.queryByText('実装')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'もっと見る' }));

    // 2ページ目が追記され、nextCursor: null でボタンが消える
    expect(await screen.findByText('実装')).toBeInTheDocument();
    expect(screen.getByText('設計レビュー')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'もっと見る' })).not.toBeInTheDocument();
  });

  it('プロジェクトで絞り込むと projectId クエリ付きでリクエストされる', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('/api/entries', ({ request }) => {
        const projectId = new URL(request.url).searchParams.get('projectId');
        if (projectId === 'p2') {
          return HttpResponse.json({ entries: [mockEntries[2]], nextCursor: null });
        }
        return HttpResponse.json({ entries: mockEntries, nextCursor: null });
      }),
    );

    renderWithQuery(<EntriesList />);

    expect(await screen.findByText('設計レビュー')).toBeInTheDocument();

    // MUI の Select(/api/projects はデフォルトハンドラで p1, p2 を返す)
    await user.click(screen.getByRole('combobox', { name: 'プロジェクト' }));
    await user.click(await screen.findByRole('option', { name: '業務' }));

    expect(await screen.findByText('実装')).toBeInTheDocument();
    expect(screen.queryByText('設計レビュー')).not.toBeInTheDocument();
  });

  it('編集ボタンで時刻編集ダイアログが開き、対象エントリの時刻が表示される', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('/api/entries', () => HttpResponse.json({ entries: mockEntries, nextCursor: null })),
    );

    renderWithQuery(<EntriesList />);

    await user.click(await screen.findByRole('button', { name: '設計レビュー の時刻を編集' }));

    expect(await screen.findByRole('heading', { name: '時刻を編集' })).toBeInTheDocument();
    expect(screen.getByLabelText('開始時刻')).toHaveValue('2026-06-10T10:00');
    expect(screen.getByLabelText('終了時刻')).toHaveValue('2026-06-10T11:00');
  });

  it('実行中(stoppedAt が null)のエントリには編集ボタンを表示しない', async () => {
    server.use(
      http.get('/api/entries', () =>
        HttpResponse.json({
          entries: [
            {
              id: 'e4',
              startedAt: '2026-06-10T12:00:00',
              stoppedAt: null,
              totalMs: 0,
              description: '計測中の作業',
              project: null,
            },
          ],
          nextCursor: null,
        }),
      ),
    );

    renderWithQuery(<EntriesList />);

    expect(await screen.findByText('計測中の作業')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: '計測中の作業 の時刻を編集' }),
    ).not.toBeInTheDocument();
  });

  it('取得失敗時はエラーメッセージを表示する', async () => {
    server.use(http.get('/api/entries', () => new HttpResponse(null, { status: 500 })));

    renderWithQuery(<EntriesList />);

    expect(await screen.findByText('履歴の取得に失敗しました')).toBeInTheDocument();
  });
});
