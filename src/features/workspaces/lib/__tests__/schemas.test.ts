// ワークスペース関連スキーマのバリデーションテスト
import { describe, it, expect } from 'vitest';
import {
  CreateWorkspaceSchema,
  UpdateMemberRoleSchema,
  CreateInviteSchema,
} from '@/features/workspaces/lib/schemas';

describe('CreateWorkspaceSchema', () => {
  it('1〜50文字の名前を受け入れる', () => {
    expect(CreateWorkspaceSchema.safeParse({ name: 'a' }).success).toBe(true);
    expect(CreateWorkspaceSchema.safeParse({ name: 'あ'.repeat(50) }).success).toBe(true);
  });

  it('空文字は拒否してメッセージを返す', () => {
    const result = CreateWorkspaceSchema.safeParse({ name: '' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('ワークスペース名を入力してください');
    }
  });

  it('51文字以上は拒否する', () => {
    expect(CreateWorkspaceSchema.safeParse({ name: 'あ'.repeat(51) }).success).toBe(false);
  });
});

describe('UpdateMemberRoleSchema', () => {
  it('editor / viewer への変更は許可する', () => {
    expect(UpdateMemberRoleSchema.safeParse({ role: 'editor' }).success).toBe(true);
    expect(UpdateMemberRoleSchema.safeParse({ role: 'viewer' }).success).toBe(true);
  });

  it('owner への昇格は拒否する', () => {
    expect(UpdateMemberRoleSchema.safeParse({ role: 'owner' }).success).toBe(false);
  });

  it('不正な値は拒否する', () => {
    expect(UpdateMemberRoleSchema.safeParse({ role: 'admin' }).success).toBe(false);
    expect(UpdateMemberRoleSchema.safeParse({}).success).toBe(false);
  });
});

describe('CreateInviteSchema', () => {
  it('editor / viewer での招待は許可する', () => {
    expect(CreateInviteSchema.safeParse({ role: 'editor' }).success).toBe(true);
    expect(CreateInviteSchema.safeParse({ role: 'viewer' }).success).toBe(true);
  });

  it('owner ロールでの招待は拒否する', () => {
    expect(CreateInviteSchema.safeParse({ role: 'owner' }).success).toBe(false);
  });
});
