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

// stoppedAt > startedAt の整合性チェック(API スキーマとフォームスキーマで共用)
function isStoppedAfterStarted(data: { startedAt: string; stoppedAt: string }): boolean {
  return new Date(data.stoppedAt).getTime() > new Date(data.startedAt).getTime();
}
const STOPPED_AFTER_STARTED_MESSAGE = '終了時刻は開始時刻より後にしてください';

// PATCH /api/entries/[id] 用(時刻・プロジェクト・作業内容の編集)。totalMs はサーバー側で再計算する。
// projectId / description は任意(省略時は未更新)。projectId=null は「未分類」を表す。
export const UpdateTimeEntrySchema = z
  .object({
    startedAt: z.string().datetime(),
    stoppedAt: z.string().datetime(),
    projectId: z.string().nullable().optional(),
    description: z.string().max(500).nullable().optional(),
  })
  .refine(isStoppedAfterStarted, {
    message: STOPPED_AFTER_STARTED_MESSAGE,
    path: ['stoppedAt'],
  });

export type UpdateTimeEntry = z.infer<typeof UpdateTimeEntrySchema>;

// エントリ編集フォーム用(datetime-local の値 + プロジェクト/作業内容)。
// API へは時刻を ISO 8601 に、projectId は ''→null に変換して送る。
export const EditEntryFormSchema = z
  .object({
    startedAt: z.string().min(1, '開始時刻を入力してください'),
    stoppedAt: z.string().min(1, '終了時刻を入力してください'),
    // '' は「未分類」を表す(送信時に null へ正規化)
    projectId: z.string(),
    description: z.string().max(500, '作業内容は500文字以内で入力してください'),
  })
  .refine(isStoppedAfterStarted, {
    message: STOPPED_AFTER_STARTED_MESSAGE,
    path: ['stoppedAt'],
  });

export type EditEntryForm = z.infer<typeof EditEntryFormSchema>;

// GET /api/entries のクエリパラメータ(すべて任意)
export const EntriesQuerySchema = z.object({
  workspaceId: z.string().optional(),
  projectId: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  cursor: z.string().optional(),
});

export type EntriesQuery = z.infer<typeof EntriesQuerySchema>;

// カスタム型ガード(Zod 経由でランタイム検証)
export function isCreateTimeEntry(value: unknown): value is CreateTimeEntry {
  return CreateTimeEntrySchema.safeParse(value).success;
}
