// プロジェクト管理の認可ロジック
import type { WorkspaceRole } from '@/shared/types/api';

/**
 * NOTE: never による exhaustive チェック
 * WorkspaceRole に新しいロールが追加されたとき、switch の分岐漏れを
 * 実行時ではなくコンパイルエラーで検出できる(workspaces/lib/permissions.ts と同じスタイル)
 */
export function canManageProjects(role: WorkspaceRole): boolean {
  switch (role) {
    case 'owner':
    case 'editor':
      return true;
    case 'viewer':
      return false;
    default: {
      const _exhaustive: never = role;
      throw new Error(`Unhandled role: ${_exhaustive as string}`);
    }
  }
}
