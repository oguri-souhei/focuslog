// ワークスペース新規作成ダイアログ(ボタン込み)
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
import type { CreateWorkspaceInput } from '@/features/workspaces/lib/schemas';
import { CreateWorkspaceSchema } from '@/features/workspaces/lib/schemas';

export function CreateWorkspaceDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateWorkspaceInput>({ resolver: zodResolver(CreateWorkspaceSchema) });

  const handleClose = () => {
    setOpen(false);
    setServerError(null);
    reset();
  };

  const onSubmit = async (data: CreateWorkspaceInput) => {
    setServerError(null);
    try {
      const res = await fetch('/api/workspaces', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        setServerError('ワークスペースの作成に失敗しました');
        return;
      }

      handleClose();
      // NOTE: 一覧(WorkspacesList)は RSC が DB を直接読むので、クライアント側に
      // キャッシュが無い。router.refresh() でサーバー側の再レンダリングを要求し、
      // クライアント状態(このダイアログ等)は保ったまま RSC 部分だけ更新する。
      router.refresh();
    } catch (error) {
      console.error(error);
      setServerError('エラーが発生しました。しばらく経ってからお試しください');
    }
  };

  return (
    <>
      <Button variant="contained" onClick={() => setOpen(true)}>
        + 新規作成
      </Button>
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="xs">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogTitle>ワークスペースを作成</DialogTitle>
          <DialogContent>
            {serverError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {serverError}
              </Alert>
            )}
            <TextField
              label="ワークスペース名"
              {...register('name')}
              error={!!errors.name}
              helperText={errors.name?.message}
              fullWidth
              autoFocus
              margin="dense"
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleClose}>キャンセル</Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? '作成中…' : '作成'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  );
}
