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
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import { useEntries, type Entry } from '@/features/entries/hooks/useEntries';
import { groupEntriesByDay } from '@/features/entries/lib/groupEntriesByDay';
import { formatDuration } from '@/features/timer/lib/formatDuration';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { EntriesListSkeleton } from './EntriesListSkeleton';
import { EditEntryDialog } from './EditEntryDialog';

// 時間表示は等幅フォント + tabular-nums で桁を揃える
const MONO = 'ui-monospace, SFMono-Regular, Menlo, "Roboto Mono", monospace';

export function EntriesList() {
  // '' = すべてのプロジェクト
  const [projectId, setProjectId] = useState('');
  // 時刻編集ダイアログの対象エントリ(null なら閉じる)
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);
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
        <Box sx={{ textAlign: 'center', color: 'text.secondary', py: 8 }}>
          <Typography>まだ記録がありません</Typography>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            タイマーを開始すると、ここに履歴が表示されます
          </Typography>
        </Box>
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
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontFamily: MONO, fontVariantNumeric: 'tabular-nums' }}
            >
              合計 {formatDuration(group.totalMs)}
            </Typography>
          </Stack>
          <Stack spacing={1}>
            {group.entries.map((entry) => (
              <Card key={entry.id}>
                {/* 左: 作業内容 + プロジェクト / 右: 計測時間(等幅で揃える)+ 編集ボタン */}
                <CardContent
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 2,
                    py: 1.5,
                    '&:last-child': { pb: 1.5 },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography sx={{ fontWeight: 600 }} noWrap>
                      {entry.description ?? '(無題)'}
                    </Typography>
                    <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.25 }}>
                      <Box
                        aria-hidden
                        sx={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          flexShrink: 0,
                          bgcolor: entry.project?.color ?? 'text.disabled',
                        }}
                      />
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {entry.project?.name ?? '未分類'}
                      </Typography>
                    </Stack>
                  </Box>
                  <Stack direction="row" spacing={0.5} alignItems="center" sx={{ flexShrink: 0 }}>
                    <Typography
                      sx={{
                        fontFamily: MONO,
                        fontVariantNumeric: 'tabular-nums',
                        fontWeight: 600,
                        color: 'text.secondary',
                      }}
                    >
                      {formatDuration(entry.totalMs)}
                    </Typography>
                    {/* 実行中(stoppedAt が null)のエントリはタイマー管理中のため編集不可 */}
                    {entry.stoppedAt && (
                      <IconButton
                        size="small"
                        aria-label={`${entry.description ?? '(無題)'} の時刻を編集`}
                        onClick={() => setEditingEntry(entry)}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    )}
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

      <EditEntryDialog
        open={!!editingEntry}
        onClose={() => setEditingEntry(null)}
        entry={editingEntry}
      />
    </Stack>
  );
}
