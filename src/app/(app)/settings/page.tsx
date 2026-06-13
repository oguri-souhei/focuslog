// 設定(ダークモード、通知 等)
'use client';

import { SettingsPanel } from '@/features/auth/components/SettingsPanel';
import { PageHeading } from '@/shared/components/PageHeading';

export default function SettingsPage() {
  return (
    <div>
      <PageHeading title="設定" />
      <SettingsPanel />
    </div>
  );
}
