// 設定(ダークモード、Obsidian 連携 等)
'use client';

import { Divider, Stack } from '@mui/material';
import { SettingsPanel } from '@/features/auth/components/SettingsPanel';
import { ObsidianIntegrationPanel } from '@/features/obsidian/components/ObsidianIntegrationPanel';
import { PageHeading } from '@/shared/components/PageHeading';

export default function SettingsPage() {
  return (
    <div>
      <PageHeading title="設定" />
      <Stack spacing={4}>
        <SettingsPanel />
        <Divider />
        <ObsidianIntegrationPanel />
      </Stack>
    </div>
  );
}
