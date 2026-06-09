// 設定(ダークモード、通知 等)
'use client';

import { SettingsPanel } from '@/features/auth/components/SettingsPanel';

export default function SettingsPage() {
  return (
    <div>
      <h1>設定</h1>
      <SettingsPanel />
    </div>
  );
}
