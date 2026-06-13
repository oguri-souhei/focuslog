// Obsidian 連携設定の取得・保存(TanStack Query)
'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateObsidianConfig } from '@/features/obsidian/lib/schemas';

export type ObsidianConfigData = {
  config: { vaultPath: string; dailyNoteFolder: string; dateFormat: string } | null;
  projects: { id: string; name: string; obsidianKey: string | null }[];
};

export function useObsidianConfig(workspaceId: string | undefined) {
  return useQuery<ObsidianConfigData>({
    queryKey: ['obsidian', 'config', workspaceId],
    queryFn: async () => {
      const res = await fetch(
        `/api/obsidian/config?workspaceId=${encodeURIComponent(workspaceId!)}`,
      );
      if (!res.ok) throw new Error('設定の取得に失敗しました');
      return res.json();
    },
    enabled: !!workspaceId,
  });
}

export function useUpdateObsidianConfig() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: UpdateObsidianConfig) => {
      const res = await fetch('/api/obsidian/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      if (!res.ok) throw new Error('設定の保存に失敗しました');
      return res.json() as Promise<ObsidianConfigData>;
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['obsidian', 'config', variables.workspaceId] });
      // マッピングは Project.obsidianKey を更新するため projects キャッシュも無効化
      queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });
}
