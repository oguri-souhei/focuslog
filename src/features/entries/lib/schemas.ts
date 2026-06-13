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

// PATCH /api/entries/[id] 用(時刻の編集)。totalMs はサーバー側で再計算する
export const UpdateTimeEntrySchema = z
  .object({
    startedAt: z.string().datetime(),
    stoppedAt: z.string().datetime(),
  })
  .refine(isStoppedAfterStarted, {
    message: STOPPED_AFTER_STARTED_MESSAGE,
    path: ['stoppedAt'],
  });

export type UpdateTimeEntry = z.infer<typeof UpdateTimeEntrySchema>;

// 時刻編集フォーム用(datetime-local の値。タイムゾーンなしのため API へは ISO 8601 に変換して送る)
export const EditEntryTimeFormSchema = z
  .object({
    startedAt: z.string().min(1, '開始時刻を入力してください'),
    stoppedAt: z.string().min(1, '終了時刻を入力してください'),
  })
  .refine(isStoppedAfterStarted, {
    message: STOPPED_AFTER_STARTED_MESSAGE,
    path: ['stoppedAt'],
  });

export type EditEntryTimeForm = z.infer<typeof EditEntryTimeFormSchema>;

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
