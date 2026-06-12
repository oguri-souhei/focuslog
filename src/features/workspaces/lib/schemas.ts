// ワークスペース関連の Zod スキーマ(フォームと API で共用)
import { z } from 'zod';

export const CreateWorkspaceSchema = z.object({
  name: z
    .string()
    .min(1, 'ワークスペース名を入力してください')
    .max(50, '50文字以内で入力してください'),
});

export type CreateWorkspaceInput = z.infer<typeof CreateWorkspaceSchema>;

// NOTE: ロール変更・招待とも 'owner' を意図的に除外している。
// owner はワークスペース作成時にのみ付与される設計で、API 経由の昇格を許すと
// 「owner が複数いる」「所有権の移転」という複雑なケースが生まれるため、
// スキーマレベル(= API とフォームの両方)で権限昇格の入口を塞いでいる。
export const UpdateMemberRoleSchema = z.object({
  role: z.enum(['editor', 'viewer'], { message: 'ロールは editor か viewer を指定してください' }),
});

export type UpdateMemberRoleInput = z.infer<typeof UpdateMemberRoleSchema>;

export const CreateInviteSchema = z.object({
  role: z.enum(['editor', 'viewer'], { message: 'ロールは editor か viewer を指定してください' }),
});

export type CreateInviteInput = z.infer<typeof CreateInviteSchema>;
