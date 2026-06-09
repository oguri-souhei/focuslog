// プロジェクト関連の Zod スキーマ
import { z } from 'zod';

export const CreateProjectSchema = z.object({
  name: z.string().min(1).max(50),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'HEX カラー(#RRGGBB)で入力してください'),
  workspaceId: z.string(),
});

export type CreateProject = z.infer<typeof CreateProjectSchema>;
