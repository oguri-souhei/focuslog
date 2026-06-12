'use client';

import { useQuery } from '@tanstack/react-query';

type Workspace = {
  id: string;
  name: string;
  role: 'owner' | 'editor' | 'viewer';
};

// NOTE: tanstack を使用
export function useCurrentWorkspace() {
  return useQuery<{ workspace: Workspace }>({
    queryKey: ['workspaces', 'current'],
    queryFn: async () => {
      const res = await fetch('/api/workspaces/current');
      if (!res.ok) throw new Error('Failed to fetch workspace');
      return res.json();
    },
    staleTime: Infinity, // 個人用 WS は基本変わらない
  });
}
