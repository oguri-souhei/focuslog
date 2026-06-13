// Obsidian 連携設定フォーム(Vault 設定 + プロジェクトのマッピング)
'use client';

import { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Alert, Box, Button, Stack, TextField, Typography } from '@mui/material';
import {
  ObsidianConfigFormSchema,
  type ObsidianConfigForm as FormValues,
} from '@/features/obsidian/lib/schemas';
import {
  useUpdateObsidianConfig,
  type ObsidianConfigData,
} from '@/features/obsidian/hooks/useObsidianConfig';

type Props = {
  workspaceId: string;
  data: ObsidianConfigData;
};

// API レスポンス → フォーム初期値。obsidianKey の null は空文字(連携しない)に変換する
function toFormValues(data: ObsidianConfigData): FormValues {
  return {
    vaultPath: data.config?.vaultPath ?? '',
    dailyNoteFolder: data.config?.dailyNoteFolder ?? '',
    dateFormat: data.config?.dateFormat ?? 'yyyy-MM-dd',
    mappings: data.projects.map((p) => ({ projectId: p.id, obsidianKey: p.obsidianKey ?? '' })),
  };
}

export function ObsidianConfigForm({ workspaceId, data }: Props) {
  const updateConfig = useUpdateObsidianConfig();
  const [serverError, setServerError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(ObsidianConfigFormSchema),
    defaultValues: toFormValues(data),
  });
  const { fields } = useFieldArray({ control, name: 'mappings' });

  // 保存後の再取得などで data が変わったらフォームを同期する
  useEffect(() => {
    reset(toFormValues(data));
  }, [data, reset]);

  const projectName = (projectId: string) =>
    data.projects.find((p) => p.id === projectId)?.name ?? projectId;

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    setSaved(false);
    try {
      await updateConfig.mutateAsync({ ...values, workspaceId });
      setSaved(true);
    } catch {
      setServerError('設定の保存に失敗しました');
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <Stack spacing={2}>
        {serverError && <Alert severity="error">{serverError}</Alert>}
        {saved && <Alert severity="success">設定を保存しました</Alert>}

        <TextField
          label="Vault のパス"
          {...register('vaultPath')}
          error={!!errors.vaultPath}
          helperText={errors.vaultPath?.message ?? '例: /Users/you/ObsidianVault'}
          fullWidth
        />
        <TextField
          label="デイリーノートのフォルダ"
          {...register('dailyNoteFolder')}
          error={!!errors.dailyNoteFolder}
          helperText={errors.dailyNoteFolder?.message ?? 'Vault 直下なら空欄。例: Daily'}
          fullWidth
        />
        <TextField
          label="日付書式"
          {...register('dateFormat')}
          error={!!errors.dateFormat}
          helperText={
            errors.dateFormat?.message ?? 'date-fns 書式。Obsidian の YYYY-MM-DD は yyyy-MM-dd'
          }
          fullWidth
        />

        <Box>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            プロジェクト → フロントマターキー
          </Typography>
          {fields.length === 0 ? (
            <Typography variant="body2" color="text.secondary">
              プロジェクトがありません
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {fields.map((field, index) => (
                <Stack key={field.id} direction="row" spacing={1} alignItems="center">
                  <Typography sx={{ minWidth: 120 }}>{projectName(field.projectId)}</Typography>
                  <TextField
                    size="small"
                    placeholder="(連携しない)"
                    aria-label={`${projectName(field.projectId)} のフロントマターキー`}
                    {...register(`mappings.${index}.obsidianKey`)}
                    error={!!errors.mappings?.[index]?.obsidianKey}
                    helperText={errors.mappings?.[index]?.obsidianKey?.message}
                    fullWidth
                  />
                </Stack>
              ))}
            </Stack>
          )}
        </Box>

        <Box>
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            保存
          </Button>
        </Box>
      </Stack>
    </form>
  );
}
