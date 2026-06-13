// デイリーノート書き出しパネル(日付選択 + 書き出しボタン + 結果表示)
'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { useObsidianSync } from '@/features/obsidian/hooks/useObsidianSync';

type Props = {
  workspaceId: string;
};

export function ObsidianSyncPanel({ workspaceId }: Props) {
  const sync = useObsidianSync();
  // デフォルトはサーバー/クライアントのローカル今日
  const [date, setDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));

  return (
    <Stack spacing={2}>
      <Typography variant="subtitle2">デイリーノートに書き出す</Typography>
      <Stack direction="row" spacing={1} alignItems="center">
        <TextField
          type="date"
          label="対象日"
          size="small"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <Button
          variant="contained"
          onClick={() => sync.mutate({ workspaceId, date })}
          disabled={sync.isPending}
        >
          書き出す
        </Button>
      </Stack>

      {sync.isError && <Alert severity="error">{sync.error.message}</Alert>}
      {sync.isSuccess &&
        (sync.data.written.length === 0 ? (
          <Alert severity="info">対象日に連携対象の記録がありませんでした</Alert>
        ) : (
          <Alert severity="success">
            {sync.data.created ? '作成しました' : '更新しました'}:{' '}
            {sync.data.written.map((w) => `${w.key} ${w.hours}h`).join(', ')}
          </Alert>
        ))}
    </Stack>
  );
}
