// Obsidian デイリーノート書き出し(TanStack Query mutation)
'use client';

import { useMutation } from '@tanstack/react-query';

export type SyncResult = {
  filePath: string;
  created: boolean;
  written: { key: string; hours: number }[];
};

export function useObsidianSync() {
  return useMutation<SyncResult, Error, { workspaceId: string; date?: string }>({
    mutationFn: async (input) => {
      const res = await fetch('/api/obsidian/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      // API はエラー時に { message } を返すので、それをそのまま表示に使う
      if (!res.ok) throw new Error(data?.message ?? '書き出しに失敗しました');
      return data as SyncResult;
    },
  });
}
