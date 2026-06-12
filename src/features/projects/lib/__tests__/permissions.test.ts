// プロジェクト管理権限のユニットテスト
import { describe, it, expect } from 'vitest';
import { canManageProjects } from '@/features/projects/lib/permissions';

describe('canManageProjects', () => {
  it('owner はプロジェクト管理可', () => {
    expect(canManageProjects('owner')).toBe(true);
  });
  it('editor はプロジェクト管理可', () => {
    expect(canManageProjects('editor')).toBe(true);
  });
  it('viewer はプロジェクト管理不可', () => {
    expect(canManageProjects('viewer')).toBe(false);
  });
});
