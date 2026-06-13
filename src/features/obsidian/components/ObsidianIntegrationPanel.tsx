// Obsidian 連携パネル(設定フォーム + 書き出しパネルを束ねるエントリ)
'use client';

import { Alert, CircularProgress, Divider, Stack, Typography } from '@mui/material';
import { useCurrentWorkspace } from '@/features/workspaces/hooks/useCurrentWorkspace';
import { useObsidianConfig } from '@/features/obsidian/hooks/useObsidianConfig';
import { ObsidianConfigForm } from '@/features/obsidian/components/ObsidianConfigForm';
import { ObsidianSyncPanel } from '@/features/obsidian/components/ObsidianSyncPanel';

export function ObsidianIntegrationPanel() {
  const workspaceQuery = useCurrentWorkspace();
  const workspaceId = workspaceQuery.data?.workspace.id;
  const configQuery = useObsidianConfig(workspaceId);

  if (workspaceQuery.isLoading || configQuery.isLoading) {
    return <CircularProgress size={24} />;
  }
  if (!workspaceId || configQuery.isError || !configQuery.data) {
    return <Alert severity="error">Obsidian 連携の読み込みに失敗しました</Alert>;
  }

  return (
    <Stack spacing={3}>
      <Typography variant="h6">Obsidian 連携</Typography>
      <ObsidianConfigForm workspaceId={workspaceId} data={configQuery.data} />
      <Divider />
      <ObsidianSyncPanel workspaceId={workspaceId} />
    </Stack>
  );
}
