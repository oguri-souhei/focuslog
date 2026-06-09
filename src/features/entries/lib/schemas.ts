// エントリ関連の Zod スキーマ
// 詳細: ../Study/Front-End-Lv2/ForcusLog/要件定義.md 「Lv2 評価項目マッピング」
import { z } from 'zod';

export const CreateTimeEntrySchema = z.object({
  startedAt: z.string().datetime(),
  stoppedAt: z.string().datetime().nullable(),
  totalMs: z.number().int().nonnegative(),
  description: z.string().max(500).nullable(),
  projectId: z.string().nullable(),
  workspaceId: z.string(),
});

export type CreateTimeEntry = z.infer<typeof CreateTimeEntrySchema>;

// カスタム型ガード(Zod 経由でランタイム検証)
export function isCreateTimeEntry(value: unknown): value is CreateTimeEntry {
  return CreateTimeEntrySchema.safeParse(value).success;
}
