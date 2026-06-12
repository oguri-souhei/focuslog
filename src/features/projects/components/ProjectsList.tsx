// プロジェクト一覧(作成・編集・アーカイブ・削除)
'use client';

import { useState } from 'react';
import {
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography,
} from '@mui/material';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import { useProjects, type Project } from '@/features/projects/hooks/useProjects';
import { useDeleteProject, useUpdateProject } from '@/features/projects/hooks/useProjectMutations';
import { useCurrentWorkspace } from '@/features/workspaces/hooks/useCurrentWorkspace';
import { ProjectFormDialog } from '@/features/projects/components/ProjectFormDialog';

export function ProjectsList() {
  const { data, isLoading } = useProjects();
  const { data: workspaceData } = useCurrentWorkspace();
  const updateProject = useUpdateProject();
  const deleteProject = useDeleteProject();

  // 作成・編集ダイアログ(editingProject が null なら作成モード)
  const [formOpen, setFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // カードごとのアクションメニュー
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuProject, setMenuProject] = useState<Project | null>(null);

  // 削除確認ダイアログ
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);

  const workspaceId = workspaceData?.workspace.id;

  const closeMenu = () => setMenuAnchor(null);

  const handleEdit = () => {
    setEditingProject(menuProject);
    setFormOpen(true);
    closeMenu();
  };

  const handleArchive = () => {
    if (menuProject) {
      updateProject.mutate({ id: menuProject.id, data: { archived: true } });
    }
    closeMenu();
  };

  const handleDeleteClick = () => {
    setDeleteTarget(menuProject);
    closeMenu();
  };

  const handleDeleteConfirm = () => {
    if (deleteTarget) {
      deleteProject.mutate(deleteTarget.id, { onSuccess: () => setDeleteTarget(null) });
    }
  };

  if (isLoading) return <p>読み込み中...</p>;

  const projects = data?.projects ?? [];

  return (
    <div>
      <Stack direction="row" justifyContent="flex-end" sx={{ mb: 2 }}>
        <Button
          variant="contained"
          disabled={!workspaceId}
          onClick={() => {
            setEditingProject(null);
            setFormOpen(true);
          }}
        >
          + 新規作成
        </Button>
      </Stack>

      {projects.length === 0 ? (
        <Typography color="text.secondary">プロジェクトがありません</Typography>
      ) : (
        <Grid container spacing={2}>
          {projects.map((p) => (
            <Grid key={p.id} item xs={12} sm={6} md={4}>
              <Card>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={1}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 16,
                        height: 16,
                        borderRadius: '50%',
                        background: p.color,
                      }}
                    />
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                      {p.name}
                    </Typography>
                    <IconButton
                      aria-label={`${p.name} のメニュー`}
                      onClick={(e) => {
                        setMenuAnchor(e.currentTarget);
                        setMenuProject(p);
                      }}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Menu anchorEl={menuAnchor} open={!!menuAnchor} onClose={closeMenu}>
        <MenuItem onClick={handleEdit}>編集</MenuItem>
        <MenuItem onClick={handleArchive}>アーカイブ</MenuItem>
        <MenuItem onClick={handleDeleteClick} sx={{ color: 'error.main' }}>
          削除
        </MenuItem>
      </Menu>

      <ProjectFormDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        workspaceId={workspaceId ?? ''}
        project={editingProject}
      />

      <Dialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)}>
        <DialogTitle>プロジェクトを削除</DialogTitle>
        <DialogContent>
          <DialogContentText>
            「{deleteTarget?.name}」を削除しますか？
            関連する時間記録は削除されず、プロジェクトとの紐付けだけが解除されます。
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteTarget(null)}>キャンセル</Button>
          <Button
            color="error"
            variant="contained"
            onClick={handleDeleteConfirm}
            disabled={deleteProject.isPending}
          >
            削除
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
