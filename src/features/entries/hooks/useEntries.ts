'use client';

// エントリ履歴の取得(cursor ベースの無限ロード)
import { useInfiniteQuery } from '@tanstack/react-query';

export type Entry = {
  id: string;
  startedAt: string;
  stoppedAt: string | null;
  totalMs: number;
  description: string | null;
  project: { id: string; name: string; color: string } | null;
};

// useMonthEntries(カレンダー表示)でも同じレスポンス型を使うため export する
export type EntriesPage = {
  entries: Entry[];
  nextCursor: string | null;
};

type EntriesFilter = {
  workspaceId?: string;
  projectId?: string;
};

export function useEntries({ workspaceId, projectId }: EntriesFilter = {}) {
  return useInfiniteQuery({
    // NOTE: queryKey は ['entries', フィルタ] の2階層。タイマー停止時に
    // invalidateQueries({ queryKey: ['entries'] }) すると prefix マッチで
    // フィルタ違いのキャッシュもまとめて無効化される設計。
    queryKey: ['entries', { workspaceId, projectId }],
    queryFn: async ({ pageParam }): Promise<EntriesPage> => {
      const params = new URLSearchParams();
      if (workspaceId) params.set('workspaceId', workspaceId);
      if (projectId) params.set('projectId', projectId);
      if (pageParam) params.set('cursor', pageParam);
      const query = params.toString();
      const res = await fetch(`/api/entries${query ? `?${query}` : ''}`);
      if (!res.ok) throw new Error('Failed to fetch entries');
      return res.json();
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
