// エントリの更新 mutation
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateTimeEntry } from '@/features/entries/lib/schemas';

/**
 * NOTE: 楽観的更新はあえて採用しない(useProjectMutations と同じ判断)
 * 時刻の編集は低頻度の操作で、invalidateQueries による再取得で体感上十分
 */
export function useUpdateEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateTimeEntry }) => {
      const res = await fetch(`/api/entries/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('エントリの更新に失敗しました');
      return res.json();
    },
    // queryKey は prefix マッチなので、フィルタ違いの一覧キャッシュもまとめて無効化される
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['entries'] }),
  });
}
