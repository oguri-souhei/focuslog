// Obsidian 連携の Zod スキーマ(フォームと API で共用)
import { z } from 'zod';

// フロントマターキー。空文字は「このプロジェクトは連携しない」を表す(API 側で null に正規化)
const obsidianKeySchema = z.string().trim().max(100, 'キーは100文字以内で入力してください');

const mappingSchema = z.object({
  projectId: z.string(),
  obsidianKey: obsidianKeySchema,
});

// 設定保存(PUT /api/obsidian/config)
export const UpdateObsidianConfigSchema = z.object({
  workspaceId: z.string(),
  vaultPath: z.string().trim().min(1, 'Vault のパスを入力してください'),
  dailyNoteFolder: z
    .string()
    .trim()
    .max(200, 'フォルダ名が長すぎます')
    // パストラバーサル防止: Vault の外に書き出させない
    .refine(
      (value) => !value.split(/[\\/]/).includes('..'),
      '「..」を含むフォルダは指定できません',
    ),
  dateFormat: z.string().trim().min(1, '日付書式を入力してください'),
  mappings: z.array(mappingSchema),
});
export type UpdateObsidianConfig = z.infer<typeof UpdateObsidianConfigSchema>;

// フォーム用(workspaceId は送信時に付与する)
export const ObsidianConfigFormSchema = UpdateObsidianConfigSchema.omit({ workspaceId: true });
export type ObsidianConfigForm = z.infer<typeof ObsidianConfigFormSchema>;

// 書き出し(POST /api/obsidian/sync)。date 省略時はサーバーのローカル今日
export const SyncRequestSchema = z.object({
  workspaceId: z.string(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, '日付は yyyy-MM-dd 形式で指定してください')
    .optional(),
});
export type SyncRequest = z.infer<typeof SyncRequestSchema>;
