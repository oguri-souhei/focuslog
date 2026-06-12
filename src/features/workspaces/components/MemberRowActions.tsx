// メンバー行の操作 UI(ロール変更 Select + 削除ボタン)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

type Props = {
  workspaceId: string;
  userId: string;
  role: 'editor' | 'viewer';
  name: string;
};

export function MemberRowActions({ workspaceId, userId, role, name }: Props) {
  const router = useRouter();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const endpoint = `/api/workspaces/${workspaceId}/members/${userId}`;

  const handleRoleChange = async (newRole: string) => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(endpoint, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });
      if (!res.ok) {
        setError('ロールの変更に失敗しました');
        return;
      }
      // RSC のメンバー一覧を再取得して最新のロールを表示する
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('エラーが発生しました');
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async () => {
    setPending(true);
    setError(null);
    try {
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) {
        setError('メンバーの削除に失敗しました');
        return;
      }
      setConfirmOpen(false);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError('エラーが発生しました');
    } finally {
      setPending(false);
    }
  };

  return (
    <Stack direction="row" spacing={1} alignItems="center">
      {error && (
        <Typography variant="caption" color="error">
          {error}
        </Typography>
      )}
      <TextField
        select
        size="small"
        value={role}
        onChange={(e) => handleRoleChange(e.target.value)}
        disabled={pending}
        slotProps={{ select: { SelectDisplayProps: { 'aria-label': `${name} のロール` } } }}
      >
        <MenuItem value="editor">editor</MenuItem>
        <MenuItem value="viewer">viewer</MenuItem>
      </TextField>
      <Button color="error" onClick={() => setConfirmOpen(true)} disabled={pending}>
        削除
      </Button>
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)}>
        <DialogTitle>メンバーを削除</DialogTitle>
        <DialogContent>
          <DialogContentText>
            {name} をこのワークスペースから削除しますか？この操作は取り消せません。
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)}>キャンセル</Button>
          <Button color="error" variant="contained" onClick={handleDelete} disabled={pending}>
            {pending ? '削除中…' : '削除する'}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
}
