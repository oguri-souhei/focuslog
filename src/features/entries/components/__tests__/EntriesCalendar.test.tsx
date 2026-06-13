import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { format, setDate, startOfMonth, subMonths } from 'date-fns';
import { server } from '@/../tests/mocks/server';
import { EntriesCalendar } from '@/features/entries/components/EntriesCalendar';

// テストごとに新しい QueryClient を作る(キャッシュの持ち越し防止 + retry 無効で失敗を即検知)
function renderWithQuery(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

// カレンダーは現在の月を初期表示するため、テストデータは「今月の n 日」で動的に作る。
// startedAt は 'Z' なしのローカル時刻(日別グルーピングがタイムゾーンに依存しないように)
const startedAtOn = (dayOfMonth: number, time: string) =>
  `${format(setDate(new Date(), dayOfMonth), 'yyyy-MM-dd')}T${time}`;
// 日セルのアクセシブルネーム('yyyy年M月d日')
const cellName = (dayOfMonth: number) => format(setDate(new Date(), dayOfMonth), 'yyyy年M月d日');

const mockEntries = [
  {
    id: 'e1',
    startedAt: startedAtOn(10, '10:00:00'),
    stoppedAt: startedAtOn(10, '11:00:00'),
    totalMs: 3600000, // 1時間
    description: '設計レビュー',
    project: { id: 'p1', name: '学習', color: '#3b82f6' },
  },
  {
    id: 'e2',
    startedAt: startedAtOn(10, '09:00:00'),
    stoppedAt: startedAtOn(10, '09:30:00'),
    totalMs: 1800000, // 30分
    description: null,
    project: null,
  },
  {
    id: 'e3',
    startedAt: startedAtOn(9, '15:00:00'),
    stoppedAt: startedAtOn(9, '16:00:00'),
    totalMs: 3600000,
    description: '実装',
    project: { id: 'p2', name: '業務', color: '#10b981' },
  },
];

describe('EntriesCalendar', () => {
  it('今月のカレンダーに日ごとの件数と合計時間が表示される', async () => {
    server.use(
      http.get('/api/entries', () => HttpResponse.json({ entries: mockEntries, nextCursor: null })),
    );

    renderWithQuery(<EntriesCalendar />);

    // 月ラベル(初期表示は今月)
    expect(await screen.findByText(format(new Date(), 'yyyy年M月'))).toBeInTheDocument();

    // 10日: 2件 / 1時間30分
    const day10 = await screen.findByRole('button', { name: cellName(10) });
    expect(within(day10).getByText('2件')).toBeInTheDocument();
    expect(within(day10).getByText('01:30:00')).toBeInTheDocument();

    // 9日: 1件 / 1時間
    const day9 = screen.getByRole('button', { name: cellName(9) });
    expect(within(day9).getByText('1件')).toBeInTheDocument();
    expect(within(day9).getByText('01:00:00')).toBeInTheDocument();

    // エントリのない日(8日)にはサマリーが表示されない
    const day8 = screen.getByRole('button', { name: cellName(8) });
    expect(within(day8).queryByText(/件/)).not.toBeInTheDocument();
  });

  it('日付をクリックするとその日のエントリ詳細が表示される', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('/api/entries', () => HttpResponse.json({ entries: mockEntries, nextCursor: null })),
    );

    renderWithQuery(<EntriesCalendar />);

    // 10日をクリック → その日のエントリ(2件)が表示される
    await user.click(await screen.findByRole('button', { name: cellName(10) }));
    expect(screen.getByRole('heading', { name: `${cellName(10)}の記録` })).toBeInTheDocument();
    expect(screen.getByText('設計レビュー')).toBeInTheDocument();
    expect(screen.getByText('(無題)')).toBeInTheDocument();
    expect(screen.queryByText('実装')).not.toBeInTheDocument();

    // エントリのない日(8日)をクリック → 空メッセージ
    await user.click(screen.getByRole('button', { name: cellName(8) }));
    expect(screen.getByRole('heading', { name: `${cellName(8)}の記録` })).toBeInTheDocument();
    expect(screen.getByText('エントリがありません')).toBeInTheDocument();
    expect(screen.queryByText('設計レビュー')).not.toBeInTheDocument();
  });

  it('前の月・次の月で月を移動し、月範囲(from)付きで再取得する', async () => {
    const user = userEvent.setup();
    const requestedFroms: (string | null)[] = [];
    server.use(
      http.get('/api/entries', ({ request }) => {
        requestedFroms.push(new URL(request.url).searchParams.get('from'));
        return HttpResponse.json({ entries: [], nextCursor: null });
      }),
    );

    renderWithQuery(<EntriesCalendar />);

    // 初期表示は今月の範囲で取得
    expect(await screen.findByText(format(new Date(), 'yyyy年M月'))).toBeInTheDocument();
    await waitFor(() => expect(requestedFroms).toContain(startOfMonth(new Date()).toISOString()));

    // 前の月へ
    const prevMonth = subMonths(new Date(), 1);
    await user.click(screen.getByRole('button', { name: '前の月' }));
    expect(await screen.findByText(format(prevMonth, 'yyyy年M月'))).toBeInTheDocument();
    await waitFor(() => expect(requestedFroms).toContain(startOfMonth(prevMonth).toISOString()));

    // 次の月で今月に戻る
    await user.click(screen.getByRole('button', { name: '次の月' }));
    expect(await screen.findByText(format(new Date(), 'yyyy年M月'))).toBeInTheDocument();
  });

  it('複数ページある場合は cursor を辿って全件取得する', async () => {
    server.use(
      http.get('/api/entries', ({ request }) => {
        const cursor = new URL(request.url).searchParams.get('cursor');
        // 2ページ目(cursor 指定あり)に 9日のエントリを返す
        if (cursor === 'e2') {
          return HttpResponse.json({ entries: [mockEntries[2]], nextCursor: null });
        }
        return HttpResponse.json({ entries: mockEntries.slice(0, 2), nextCursor: 'e2' });
      }),
    );

    renderWithQuery(<EntriesCalendar />);

    // 2ページ目の 9日分まで集計に反映されている
    const day9 = await screen.findByRole('button', { name: cellName(9) });
    expect(within(day9).getByText('1件')).toBeInTheDocument();
    const day10 = screen.getByRole('button', { name: cellName(10) });
    expect(within(day10).getByText('2件')).toBeInTheDocument();
  });

  it('取得失敗時はエラーメッセージを表示する', async () => {
    server.use(http.get('/api/entries', () => new HttpResponse(null, { status: 500 })));

    renderWithQuery(<EntriesCalendar />);

    expect(await screen.findByText('履歴の取得に失敗しました')).toBeInTheDocument();
  });
});
