import { describe, expect, it } from 'vitest';
import type { ReactElement } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { format } from 'date-fns';
import { server } from '@/../tests/mocks/server';
import { EntriesView } from '@/features/entries/components/EntriesView';

// テストごとに新しい QueryClient を作る(キャッシュの持ち越し防止 + retry 無効で失敗を即検知)
function renderWithQuery(ui: ReactElement) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(<QueryClientProvider client={queryClient}>{ui}</QueryClientProvider>);
}

describe('EntriesView', () => {
  it('初期表示はリスト表示で、トグルでカレンダー表示と相互に切り替えられる', async () => {
    const user = userEvent.setup();
    server.use(
      http.get('/api/entries', () => HttpResponse.json({ entries: [], nextCursor: null })),
    );

    renderWithQuery(<EntriesView />);

    // 初期表示はリスト(プロジェクト絞り込みフィルタが見える)
    expect(await screen.findByRole('combobox', { name: 'プロジェクト' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'リスト', pressed: true })).toBeInTheDocument();

    // カレンダーへ切り替え → 月ラベルが表示され、リスト固有の UI は消える
    await user.click(screen.getByRole('button', { name: 'カレンダー' }));
    expect(await screen.findByText(format(new Date(), 'yyyy年M月'))).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'プロジェクト' })).not.toBeInTheDocument();

    // リストへ戻す
    await user.click(screen.getByRole('button', { name: 'リスト' }));
    expect(await screen.findByRole('combobox', { name: 'プロジェクト' })).toBeInTheDocument();
  });
});
