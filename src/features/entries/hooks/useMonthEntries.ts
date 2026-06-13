'use client';

// 指定月のエントリ全件取得(カレンダー表示用)
// 既存の GET /api/entries(cursor ページネーション)を from/to 付きで
// nextCursor が無くなるまで辿り、月内の全エントリを1つの配列にして返す
import { useQuery } from '@tanstack/react-query';
import { endOfMonth, format, startOfMonth } from 'date-fns';
import type { Entry, EntriesPage } from '@/features/entries/hooks/useEntries';

export function useMonthEntries(month: Date) {
  // Date をそのまま queryKey にすると参照が変わるたびに別キャッシュになるため月キー文字列にする。
  // 先頭を 'entries' にして、タイマー停止時の invalidateQueries({ queryKey: ['entries'] }) で
  // カレンダーのキャッシュもまとめて無効化されるようにしている(useEntries と同じ設計)。
  const monthKey = format(month, 'yyyy-MM');
  return useQuery({
    queryKey: ['entries', 'calendar', monthKey],
    queryFn: async (): Promise<Entry[]> => {
      const from = startOfMonth(month).toISOString();
      const to = endOfMonth(month).toISOString();
      const entries: Entry[] = [];
      let cursor: string | null = null;
      do {
        const params = new URLSearchParams({ from, to });
        if (cursor) params.set('cursor', cursor);
        const res = await fetch(`/api/entries?${params.toString()}`);
        if (!res.ok) throw new Error('Failed to fetch entries');
        const page: EntriesPage = await res.json();
        entries.push(...page.entries);
        cursor = page.nextCursor;
      } while (cursor !== null);
      return entries;
    },
  });
}
