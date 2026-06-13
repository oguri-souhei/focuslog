import { describe, expect, it } from 'vitest';
import {
  CreateTimeEntrySchema,
  EditEntryFormSchema,
  EntriesQuerySchema,
  isCreateTimeEntry,
  UpdateTimeEntrySchema,
} from '@/features/entries/lib/schemas';

// 正常系のベース。各テストで一部だけ上書きして使う
const validEntry = {
  startedAt: '2026-06-10T09:00:00.000Z',
  stoppedAt: '2026-06-10T10:30:00.000Z',
  totalMs: 5400000,
  description: '集中作業',
  projectId: 'project-1',
  workspaceId: 'workspace-1',
};

describe('CreateTimeEntrySchema', () => {
  describe('正常系', () => {
    it('すべてのフィールドが有効な場合はパースに成功する', () => {
      const result = CreateTimeEntrySchema.safeParse(validEntry);

      expect(result.success).toBe(true);
    });

    it('nullable なフィールドは null を許容する', () => {
      const result = CreateTimeEntrySchema.safeParse({
        ...validEntry,
        stoppedAt: null,
        description: null,
        projectId: null,
      });

      expect(result.success).toBe(true);
    });

    it('totalMs は 0 を許容する', () => {
      const result = CreateTimeEntrySchema.safeParse({ ...validEntry, totalMs: 0 });

      expect(result.success).toBe(true);
    });

    it('description はちょうど500文字を許容する', () => {
      const result = CreateTimeEntrySchema.safeParse({
        ...validEntry,
        description: 'あ'.repeat(500),
      });

      expect(result.success).toBe(true);
    });
  });

  describe('異常系', () => {
    it('startedAt が ISO 8601 形式でない場合は失敗する', () => {
      const result = CreateTimeEntrySchema.safeParse({
        ...validEntry,
        startedAt: '2026/06/10 09:00',
      });

      expect(result.success).toBe(false);
    });

    it('stoppedAt が ISO 8601 形式でない場合は失敗する', () => {
      const result = CreateTimeEntrySchema.safeParse({
        ...validEntry,
        stoppedAt: 'invalid',
      });

      expect(result.success).toBe(false);
    });

    it('totalMs が負の場合は失敗する', () => {
      const result = CreateTimeEntrySchema.safeParse({ ...validEntry, totalMs: -1 });

      expect(result.success).toBe(false);
    });

    it('totalMs が整数でない場合は失敗する', () => {
      const result = CreateTimeEntrySchema.safeParse({ ...validEntry, totalMs: 1.5 });

      expect(result.success).toBe(false);
    });

    it('description が500文字を超える場合は失敗する', () => {
      const result = CreateTimeEntrySchema.safeParse({
        ...validEntry,
        description: 'あ'.repeat(501),
      });

      expect(result.success).toBe(false);
    });

    it('workspaceId がない場合は失敗する', () => {
      const { workspaceId: _workspaceId, ...withoutWorkspaceId } = validEntry;
      const result = CreateTimeEntrySchema.safeParse(withoutWorkspaceId);

      expect(result.success).toBe(false);
    });

    it('nullable なフィールドも undefined(欠落)は許容しない', () => {
      const { stoppedAt: _stoppedAt, ...withoutStoppedAt } = validEntry;
      const result = CreateTimeEntrySchema.safeParse(withoutStoppedAt);

      expect(result.success).toBe(false);
    });
  });
});

describe('UpdateTimeEntrySchema', () => {
  // 正常系のベース(API へ送る ISO 8601 形式)
  const validUpdate = {
    startedAt: '2026-06-10T09:00:00.000Z',
    stoppedAt: '2026-06-10T10:30:00.000Z',
  };

  describe('正常系', () => {
    it('開始時刻より終了時刻が後ならパースに成功する', () => {
      const result = UpdateTimeEntrySchema.safeParse(validUpdate);

      expect(result.success).toBe(true);
    });

    it('projectId と description を含めてもパースに成功する(任意フィールド)', () => {
      const result = UpdateTimeEntrySchema.safeParse({
        ...validUpdate,
        projectId: 'project-1',
        description: 'メモ',
      });

      expect(result.success).toBe(true);
    });

    it('projectId / description は null を許容する(未分類・空)', () => {
      const result = UpdateTimeEntrySchema.safeParse({
        ...validUpdate,
        projectId: null,
        description: null,
      });

      expect(result.success).toBe(true);
    });
  });

  describe('異常系', () => {
    it('終了時刻が開始時刻より前の場合は失敗する', () => {
      const result = UpdateTimeEntrySchema.safeParse({
        ...validUpdate,
        stoppedAt: '2026-06-10T08:00:00.000Z',
      });

      expect(result.success).toBe(false);
    });

    it('終了時刻が開始時刻と同じ場合は失敗し、stoppedAt にエラーが付く', () => {
      const result = UpdateTimeEntrySchema.safeParse({
        ...validUpdate,
        stoppedAt: validUpdate.startedAt,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0]?.path).toEqual(['stoppedAt']);
        expect(result.error.issues[0]?.message).toBe('終了時刻は開始時刻より後にしてください');
      }
    });

    it('startedAt が ISO 8601 形式でない場合は失敗する', () => {
      const result = UpdateTimeEntrySchema.safeParse({
        ...validUpdate,
        startedAt: '2026/06/10 09:00',
      });

      expect(result.success).toBe(false);
    });

    it('stoppedAt がない場合は失敗する(null での部分更新は不可)', () => {
      const result = UpdateTimeEntrySchema.safeParse({ startedAt: validUpdate.startedAt });

      expect(result.success).toBe(false);
    });

    it('description が500文字を超える場合は失敗する', () => {
      const result = UpdateTimeEntrySchema.safeParse({
        ...validUpdate,
        description: 'あ'.repeat(501),
      });

      expect(result.success).toBe(false);
    });
  });
});

describe('EditEntryFormSchema', () => {
  // 正常系のベース(datetime-local 入力の値 + プロジェクト/作業内容)
  const validForm = {
    startedAt: '2026-06-10T09:00',
    stoppedAt: '2026-06-10T10:30',
    projectId: 'project-1',
    description: '集中作業',
  };

  it('datetime-local 形式の値でパースに成功する', () => {
    const result = EditEntryFormSchema.safeParse(validForm);

    expect(result.success).toBe(true);
  });

  it('projectId が空文字(未分類)・description が空でもパースに成功する', () => {
    const result = EditEntryFormSchema.safeParse({ ...validForm, projectId: '', description: '' });

    expect(result.success).toBe(true);
  });

  it('description が500文字を超える場合は失敗する', () => {
    const result = EditEntryFormSchema.safeParse({ ...validForm, description: 'あ'.repeat(501) });

    expect(result.success).toBe(false);
  });

  it('終了時刻が開始時刻以前の場合は失敗し、stoppedAt にエラーが付く', () => {
    const result = EditEntryFormSchema.safeParse({
      ...validForm,
      stoppedAt: '2026-06-10T09:00',
    });

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.path).toEqual(['stoppedAt']);
      expect(result.error.issues[0]?.message).toBe('終了時刻は開始時刻より後にしてください');
    }
  });

  it('開始時刻が空の場合は失敗する', () => {
    const result = EditEntryFormSchema.safeParse({ ...validForm, startedAt: '' });

    expect(result.success).toBe(false);
  });

  it('終了時刻が空の場合は失敗する', () => {
    const result = EditEntryFormSchema.safeParse({ ...validForm, stoppedAt: '' });

    expect(result.success).toBe(false);
  });
});

describe('EntriesQuerySchema', () => {
  it('全パラメータ未指定(空オブジェクト)でもパースに成功する', () => {
    const result = EntriesQuerySchema.safeParse({});

    expect(result.success).toBe(true);
  });

  it('すべてのパラメータが有効な場合はパースに成功する', () => {
    const result = EntriesQuerySchema.safeParse({
      workspaceId: 'workspace-1',
      projectId: 'project-1',
      from: '2026-06-01T00:00:00.000Z',
      to: '2026-06-10T23:59:59.000Z',
      cursor: 'entry-20',
    });

    expect(result.success).toBe(true);
  });

  it('from が ISO 8601 形式でない場合は失敗する', () => {
    const result = EntriesQuerySchema.safeParse({ from: '2026/06/01' });

    expect(result.success).toBe(false);
  });

  it('to が ISO 8601 形式でない場合は失敗する', () => {
    const result = EntriesQuerySchema.safeParse({ to: 'invalid' });

    expect(result.success).toBe(false);
  });
});

describe('isCreateTimeEntry', () => {
  it('有効な値に対して true を返す', () => {
    expect(isCreateTimeEntry(validEntry)).toBe(true);
  });

  it('無効な値に対して false を返す', () => {
    expect(isCreateTimeEntry({ ...validEntry, totalMs: -1 })).toBe(false);
  });

  it('オブジェクトでない値に対して false を返す', () => {
    expect(isCreateTimeEntry(null)).toBe(false);
    expect(isCreateTimeEntry(undefined)).toBe(false);
    expect(isCreateTimeEntry('string')).toBe(false);
  });
});
