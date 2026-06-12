// プロジェクト関連の Zod スキーマ(フォームと API で共用)
import { z } from 'zod';

const nameSchema = z
  .string()
  .min(1, 'プロジェクト名を入力してください')
  .max(50, 'プロジェクト名は50文字以内で入力してください');
const colorSchema = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'HEX カラー(#RRGGBB)で入力してください');

export const CreateProjectSchema = z.object({
  name: nameSchema,
  color: colorSchema,
  workspaceId: z.string(),
});

export type CreateProject = z.infer<typeof CreateProjectSchema>;

// PATCH /api/projects/[id] 用の部分更新スキーマ。
// アーカイブ/復元は archived フラグで受け取り、API 側で archivedAt の set/null に変換する
export const UpdateProjectSchema = z
  .object({
    name: nameSchema,
    color: colorSchema,
    archived: z.boolean(),
  })
  .partial();

export type UpdateProject = z.infer<typeof UpdateProjectSchema>;
