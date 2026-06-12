// プロジェクトスキーマのバリデーションテスト
import { describe, expect, it } from 'vitest';
import { CreateProjectSchema, UpdateProjectSchema } from '@/features/projects/lib/schemas';

// 正常系のベース。各テストで一部だけ上書きして使う
const validProject = {
  name: '学習',
  color: '#3b82f6',
  workspaceId: 'workspace-1',
};

describe('CreateProjectSchema', () => {
  describe('正常系', () => {
    it('すべてのフィールドが有効な場合はパースに成功する', () => {
      const result = CreateProjectSchema.safeParse(validProject);

      expect(result.success).toBe(true);
    });

    it('name はちょうど50文字を許容する', () => {
      const result = CreateProjectSchema.safeParse({ ...validProject, name: 'あ'.repeat(50) });

      expect(result.success).toBe(true);
    });
  });

  describe('異常系', () => {
    it('name が空の場合は失敗する', () => {
      const result = CreateProjectSchema.safeParse({ ...validProject, name: '' });

      expect(result.success).toBe(false);
    });

    it('name が50文字を超える場合は失敗する', () => {
      const result = CreateProjectSchema.safeParse({ ...validProject, name: 'あ'.repeat(51) });

      expect(result.success).toBe(false);
    });

    it('color が HEX 形式(#RRGGBB)でない場合は失敗する', () => {
      const result = CreateProjectSchema.safeParse({ ...validProject, color: 'blue' });

      expect(result.success).toBe(false);
    });

    it('workspaceId がない場合は失敗する', () => {
      const { workspaceId: _workspaceId, ...withoutWorkspaceId } = validProject;
      const result = CreateProjectSchema.safeParse(withoutWorkspaceId);

      expect(result.success).toBe(false);
    });
  });
});

describe('UpdateProjectSchema', () => {
  describe('正常系', () => {
    it('name だけの部分更新を許容する', () => {
      const result = UpdateProjectSchema.safeParse({ name: '新しい名前' });

      expect(result.success).toBe(true);
    });

    it('color だけの部分更新を許容する', () => {
      const result = UpdateProjectSchema.safeParse({ color: '#10b981' });

      expect(result.success).toBe(true);
    });

    it('archived フラグ(アーカイブ/復元)を許容する', () => {
      expect(UpdateProjectSchema.safeParse({ archived: true }).success).toBe(true);
      expect(UpdateProjectSchema.safeParse({ archived: false }).success).toBe(true);
    });

    it('空オブジェクトも許容する(何も更新しない)', () => {
      const result = UpdateProjectSchema.safeParse({});

      expect(result.success).toBe(true);
    });
  });

  describe('異常系', () => {
    it('name が空の場合は失敗する', () => {
      const result = UpdateProjectSchema.safeParse({ name: '' });

      expect(result.success).toBe(false);
    });

    it('color が HEX 形式でない場合は失敗する', () => {
      const result = UpdateProjectSchema.safeParse({ color: 'red' });

      expect(result.success).toBe(false);
    });

    it('archived が boolean でない場合は失敗する', () => {
      const result = UpdateProjectSchema.safeParse({ archived: 'true' });

      expect(result.success).toBe(false);
    });
  });
});
