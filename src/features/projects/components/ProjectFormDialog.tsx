// プロジェクト作成・編集ダイアログ(フォームを作成/編集で共用)
'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { CreateProjectSchema } from '@/features/projects/lib/schemas';
import { useCreateProject, useUpdateProject } from '@/features/projects/hooks/useProjectMutations';
import type { Project } from '@/features/projects/hooks/useProjects';

// プリセットカラーパレット(自由入力はさせず、ここから選択)
const PRESET_COLORS = [
  '#3b82f6', // 青
  '#10b981', // 緑
  '#f59e0b', // 橙
  '#ef4444', // 赤
  '#8b5cf6', // 紫
  '#ec4899', // 桃
  '#14b8a6', // 青緑
  '#64748b', // 灰
];

// フォーム入力は name / color のみ(workspaceId は送信時に付与)
const ProjectFormSchema = CreateProjectSchema.omit({ workspaceId: true });
type ProjectFormInput = z.infer<typeof ProjectFormSchema>;

type Props = {
  open: boolean;
  onClose: () => void;
  workspaceId: string;
  /** 渡された場合は編集モード */
  project?: Project | null;
};

export function ProjectFormDialog({ open, onClose, workspaceId, project }: Props) {
  const createProject = useCreateProject();
  const updateProject = useUpdateProject();
  const isEdit = !!project;

  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormInput>({
    resolver: zodResolver(ProjectFormSchema),
    defaultValues: { name: '', color: PRESET_COLORS[0] },
  });

  // 開くたびに対象プロジェクト(なければ空)でフォームを初期化する
  useEffect(() => {
    if (open) {
      setServerError(null);
      reset(
        project
          ? { name: project.name, color: project.color }
          : { name: '', color: PRESET_COLORS[0] },
      );
    }
  }, [open, project, reset]);

  const selectedColor = watch('color');

  const onSubmit = async (data: ProjectFormInput) => {
    setServerError(null);
    try {
      if (project) {
        await updateProject.mutateAsync({ id: project.id, data });
      } else {
        await createProject.mutateAsync({ ...data, workspaceId });
      }
      onClose();
    } catch {
      setServerError('保存に失敗しました。時間をおいて再度お試しください');
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogTitle>{isEdit ? 'プロジェクトを編集' : 'プロジェクトを作成'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            {serverError && <Alert severity="error">{serverError}</Alert>}
            <TextField
              label="プロジェクト名"
              {...register('name')}
              error={!!errors.name}
              helperText={errors.name?.message}
              fullWidth
              autoFocus
            />
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                カラー
              </Typography>
              <Stack direction="row" spacing={1}>
                {PRESET_COLORS.map((color) => (
                  <Box
                    key={color}
                    component="button"
                    type="button"
                    aria-label={`カラー ${color}`}
                    aria-pressed={selectedColor === color}
                    onClick={() => setValue('color', color, { shouldValidate: true })}
                    sx={{
                      width: 28,
                      height: 28,
                      p: 0,
                      borderRadius: '50%',
                      bgcolor: color,
                      cursor: 'pointer',
                      border: selectedColor === color ? '3px solid' : '1px solid',
                      borderColor: selectedColor === color ? 'text.primary' : 'divider',
                    }}
                  />
                ))}
              </Stack>
              {errors.color && <FormHelperText error>{errors.color.message}</FormHelperText>}
            </Box>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>キャンセル</Button>
          {/* 送信中は無効化して二重リクエストを防止 */}
          <Button type="submit" variant="contained" disabled={isSubmitting}>
            {isEdit ? '保存' : '作成'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
