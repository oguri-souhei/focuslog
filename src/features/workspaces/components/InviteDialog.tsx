// 招待リンク発行ダイアログ(ボタン込み)
'use client';

import { useState } from 'react';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from '@mui/material';

type Props = { workspaceId: string };

export function InviteDialog({ workspaceId }: Props) {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<'editor' | 'viewer'>('viewer');
  const [inviteUrl, setInviteUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleClose = () => {
    setOpen(false);
    setRole('viewer');
    setInviteUrl(null);
    setCopied(false);
    setError(null);
  };

  const handleIssue = async () => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/workspaces/${workspaceId}/invites`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });

      if (!res.ok) {
        setError('招待リンクの発行に失敗しました');
        return;
      }

      const data = (await res.json()) as { inviteUrl: string };
      setInviteUrl(data.inviteUrl);
    } catch (err) {
      console.error(err);
      setError('エラーが発生しました。しばらく経ってからお試しください');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async () => {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
  };

  return (
    <>
      <Button variant="outlined" onClick={() => setOpen(true)}>
        招待リンク発行
      </Button>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>メンバーを招待</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {error && <Alert severity="error">{error}</Alert>}
            {inviteUrl ? (
              // 発行後: URL の表示とコピー
              <Stack direction="row" spacing={1}>
                <TextField
                  label="招待 URL"
                  value={inviteUrl}
                  slotProps={{ input: { readOnly: true } }}
                  fullWidth
                />
                <Button onClick={handleCopy}>{copied ? 'コピーしました' : 'コピー'}</Button>
              </Stack>
            ) : (
              // 発行前: ロール選択
              <TextField
                select
                label="ロール"
                value={role}
                onChange={(e) => setRole(e.target.value as 'editor' | 'viewer')}
                helperText="招待されたメンバーに付与するロール(リンクの有効期限は7日間)"
                fullWidth
              >
                <MenuItem value="editor">editor</MenuItem>
                <MenuItem value="viewer">viewer</MenuItem>
              </TextField>
            )}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>閉じる</Button>
          {!inviteUrl && (
            <Button variant="contained" onClick={handleIssue} disabled={submitting}>
              {submitting ? '発行中…' : '発行する'}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
