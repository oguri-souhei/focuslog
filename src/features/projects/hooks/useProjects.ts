'use client';

import { useQuery } from '@tanstack/react-query';

export type Project = { id: string; name: string; color: string; workspaceId: string };

type UseProjectsOptions = {
  /** 指定するとそのワークスペースのプロジェクトに絞り込む(未指定なら所属全 WS) */
  workspaceId?: string;
};

export function useProjects({ workspaceId }: UseProjectsOptions = {}) {
  return useQuery<{ projects: Project[] }>({
    // プレフィックス ['projects'] は invalidateQueries の prefix マッチに使うため固定
    queryKey: workspaceId ? ['projects', { workspaceId }] : ['projects'],
    queryFn: async () => {
      const query = workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : '';
      const res = await fetch(`/api/projects${query}`);
      if (!res.ok) throw new Error('Failed to fetch projects');
      return res.json();
    },
  });
}
