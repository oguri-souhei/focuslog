// プロジェクトの作成・更新・削除 mutation
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { CreateProject, UpdateProject } from '@/features/projects/lib/schemas';

/**
 * NOTE: 楽観的更新はあえて採用しない
 * プロジェクトの作成・更新・削除は低頻度の操作で、invalidateQueries による
 * 再取得で体感上十分。onMutate でのキャッシュ書き換え + 失敗時ロールバックの
 * 複雑さに見合わないと判断した(タイマーのような高頻度操作なら検討する)
 */
export function useCreateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateProject) => {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error('プロジェクトの作成に失敗しました');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateProject }) => {
      const res = await fetch(`/api/projects/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('プロジェクトの更新に失敗しました');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('プロジェクトの削除に失敗しました');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });
}
