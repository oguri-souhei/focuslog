// RBAC の権限判定テスト
import { describe, it, expect } from 'vitest';
import { canEditEntry, canManageMembers } from '@/features/workspaces/lib/permissions';

describe('canEditEntry', () => {
  it('owner は他人のエントリも編集可', () => {
    expect(canEditEntry('owner', false)).toBe(true);
  });
  it('editor は自分のだけ編集可', () => {
    expect(canEditEntry('editor', true)).toBe(true);
    expect(canEditEntry('editor', false)).toBe(false);
  });
  it('viewer は自分のだけ編集可', () => {
    expect(canEditEntry('viewer', true)).toBe(true);
    expect(canEditEntry('viewer', false)).toBe(false);
  });
});

describe('canManageMembers', () => {
  it('owner のみメンバー管理可', () => {
    expect(canManageMembers('owner')).toBe(true);
    expect(canManageMembers('editor')).toBe(false);
    expect(canManageMembers('viewer')).toBe(false);
  });
});
