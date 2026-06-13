// エントリ編集ダイアログ(startedAt / stoppedAt / プロジェクト / 作業内容を後から修正する)
'use client';

import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import { EditEntryFormSchema, type EditEntryForm } from '@/features/entries/lib/schemas';
import { useUpdateEntry } from '@/features/entries/hooks/useEntryMutations';
import { useProjects } from '@/features/projects/hooks/useProjects';
import { useCurrentWorkspace } from '@/features/workspaces/hooks/useCurrentWorkspace';
import type { Entry } from '@/features/entries/hooks/useEntries';

// ISO 8601 → datetime-local 入力値(ローカル時刻・分単位)
function toDatetimeLocal(iso: string): string {
  return format(new Date(iso), "yyyy-MM-dd'T'HH:mm");
}

type Props = {
  open: boolean;
  onClose: () => void;
  /** 編集対象のエントリ(停止済みであること) */
  entry: Entry | null;
};

export function EditEntryDialog({ open, onClose, entry }: Props) {
  const updateEntry = useUpdateEntry();
  const [serverError, setServerError] = useState<string | null>(null);

  // プロジェクト選択肢は現在ワークスペースのものに絞る(履歴は現在 WS のエントリのため)
  const { data: workspaceData } = useCurrentWorkspace();
  const { data: projectsData } = useProjects({ workspaceId: workspaceData?.workspace.id });
  const projects = projectsData?.projects ?? [];

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditEntryForm>({
    resolver: zodResolver(EditEntryFormSchema),
    defaultValues: { startedAt: '', stoppedAt: '', projectId: '', description: '' },
  });

  // 開くたびに対象エントリの値でフォームを初期化する
  useEffect(() => {
    if (open && entry) {
      // ダイアログを開く操作への反応として初期化する正当な同期(派生状態の計算ではない)。
      // next16 の新ルール react-hooks/set-state-in-effect をこの箇所だけ許可する。
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setServerError(null);
      reset({
        startedAt: toDatetimeLocal(entry.startedAt),
        stoppedAt: entry.stoppedAt ? toDatetimeLocal(entry.stoppedAt) : '',
        projectId: entry.project?.id ?? '',
        description: entry.description ?? '',
      });
    }
  }, [open, entry, reset]);

  const onSubmit = async (data: EditEntryForm) => {
    if (!entry) return;
    setServerError(null);
    try {
      // datetime-local(ローカル時刻)→ ISO 8601(UTC)に変換し、'' のプロジェクトは未分類=null に正規化する
      await updateEntry.mutateAsync({
        id: entry.id,
        data: {
          startedAt: new Date(data.startedAt).toISOString(),
          stoppedAt: new Date(data.stoppedAt).toISOString(),
          projectId: data.projectId === '' ? null : data.projectId,
          description: data.description.trim() === '' ? null : data.description,
        },
      });
      onClose();
    } catch {
      setServerError('保存に失敗しました。時間をおいて再度お試しください');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>エントリを編集</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}
            <TextField
              label="開始時刻"
              type="datetime-local"
              {...register('startedAt')}
              error={!!errors.startedAt}
              helperText={errors.startedAt?.message}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <TextField
              label="終了時刻"
              type="datetime-local"
              {...register('stoppedAt')}
              error={!!errors.stoppedAt}
              helperText={errors.stoppedAt?.message}
              slotProps={{ inputLabel: { shrink: true } }}
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel id="edit-entry-project-label">プロジェクト</InputLabel>
              <Controller
                name="projectId"
                control={control}
                render={({ field }) => (
                  <Select labelId="edit-entry-project-label" label="プロジェクト" {...field}>
                    <MenuItem value="">未分類</MenuItem>
                    {projects.map((project) => (
                      <MenuItem key={project.id} value={project.id}>
                        {project.name}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
            <TextField
              label="作業内容"
              {...register('description')}
              error={!!errors.description}
              helperText={errors.description?.message}
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>キャンセル</Button>
          {/* 送信中は無効化して二重リクエストを防止 */}
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            保存
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
