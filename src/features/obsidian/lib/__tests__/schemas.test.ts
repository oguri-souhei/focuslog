import { describe, it, expect } from 'vitest';
import { UpdateObsidianConfigSchema, SyncRequestSchema } from '@/features/obsidian/lib/schemas';

const baseConfig = {
  workspaceId: 'ws1',
  vaultPath: '/Users/me/vault',
  dailyNoteFolder: 'Daily',
  dateFormat: 'yyyy-MM-dd',
  mappings: [{ projectId: 'p1', obsidianKey: '仕事時間' }],
};

describe('UpdateObsidianConfigSchema', () => {
  it('正しい設定を受け入れる', () => {
    expect(UpdateObsidianConfigSchema.safeParse(baseConfig).success).toBe(true);
  });

  it('vaultPath が空なら拒否する', () => {
    const result = UpdateObsidianConfigSchema.safeParse({ ...baseConfig, vaultPath: '' });
    expect(result.success).toBe(false);
  });

  it('dailyNoteFolder は空(ルート直下)を許可する', () => {
    const result = UpdateObsidianConfigSchema.safeParse({ ...baseConfig, dailyNoteFolder: '' });
    expect(result.success).toBe(true);
  });

  it('「..」を含むフォルダはパストラバーサル防止のため拒否する', () => {
    const result = UpdateObsidianConfigSchema.safeParse({
      ...baseConfig,
      dailyNoteFolder: '../secret',
    });
    expect(result.success).toBe(false);
  });

  it('マッピングのキーは空文字(連携しない)を許可する', () => {
    const result = UpdateObsidianConfigSchema.safeParse({
      ...baseConfig,
      mappings: [{ projectId: 'p1', obsidianKey: '' }],
    });
    expect(result.success).toBe(true);
  });
});

describe('SyncRequestSchema', () => {
  it('date 省略を許可する', () => {
    expect(SyncRequestSchema.safeParse({ workspaceId: 'ws1' }).success).toBe(true);
  });

  it('yyyy-MM-dd 形式の date を受け入れる', () => {
    expect(SyncRequestSchema.safeParse({ workspaceId: 'ws1', date: '2026-06-13' }).success).toBe(
      true,
    );
  });

  it('不正な date 形式を拒否する', () => {
    expect(SyncRequestSchema.safeParse({ workspaceId: 'ws1', date: '2026/06/13' }).success).toBe(
      false,
    );
  });
});
