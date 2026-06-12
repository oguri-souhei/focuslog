'use client';

// エントリ履歴一覧(日別グルーピング + もっと見る)
// NOTE: RSC + Prisma 直接取得からクライアントコンポーネント + TanStack Query に変更した。
// タイマー停止時に invalidateQueries({ queryKey: ['entries'] }) するだけで
// ページ遷移なしに履歴へ即反映される(RSC のままだと router.refresh が必要で
// ページ全体の再レンダリングになる)のが理由。
import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useEntries } from '@/features/entries/hooks/useEntries';
import { groupEntriesByDay } from '@/features/entries/lib/groupEntriesByDay';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { EntriesListSkeleton } from './EntriesListSkeleton';

export function EntriesList() {
  // '' = すべてのプロジェクト
  const [projectId, setProjectId] = useState('');
  const { data: projectsData } = useProjects();
  const { data, isPending, isError, hasNextPage, fetchNextPage, isFetchingNextPage } = useEntries({
    projectId: projectId || undefined,
  });

  const entries = data?.pages.flatMap((page) => page.entries) ?? [];
  const groups = groupEntriesByDay(entries);

  return (
    <Stack spacing={2}>
      <TextField
        select
        size="small"
        label="プロジェクト"
        value={projectId}
        onChange={(e) => setProjectId(e.target.value)}
        sx={{ maxWidth: 240 }}
      >
        <MenuItem value="">すべて</MenuItem>
        {projectsData?.projects.map((project) => (
          <MenuItem key={project.id} value={project.id}>
            {project.name}
          </MenuItem>
        ))}
      </TextField>

      {isPending && <EntriesListSkeleton />}
      {isError && <Typography color="error">履歴の取得に失敗しました</Typography>}
      {!isPending && !isError && entries.length === 0 && (
        <Typography>エントリがありません</Typography>
      )}

      {groups.map((group) => (
        <Box key={group.dateKey}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            sx={{ mb: 1 }}
          >
            <Typography variant="subtitle1" component="h2">
              {group.label}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              合計 {formatDuration(group.totalMs)}
            </Typography>
          </Stack>
          <Stack spacing={1}>
            {group.entries.map((entry) => (
              <Card key={entry.id}>
                <CardContent>
                  <Typography variant="h6">{entry.description ?? '(無題)'}</Typography>
                  <Stack direction="row" spacing={1} alignItems="center">
                    {/* プロジェクトカラーのドット */}
                    {entry.project && (
                      <Box
                        aria-hidden
                        sx={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          bgcolor: entry.project.color,
                        }}
                      />
                    )}
                    <Typography variant="body2" color="text.secondary">
                      {entry.project?.name ?? '未分類'} ・ {formatDuration(entry.totalMs)}
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </Box>
      ))}

      {hasNextPage && (
        <Button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? '読み込み中…' : 'もっと見る'}
        </Button>
      )}
    </Stack>
  );
}
