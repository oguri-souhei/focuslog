// 認可ロジック(never による exhaustive チェックの例)
import type { WorkspaceRole } from '@/shared/types/api';

export function canEditEntry(role: WorkspaceRole, isOwn: boolean): boolean {
  switch (role) {
    case 'owner':
      return true;
    case 'editor':
      return isOwn;
    case 'viewer':
      return isOwn;
    default: {
      const _exhaustive: never = role;
      throw new Error(`Unhandled role: ${_exhaustive as string}`);
    }
  }
}

export function canManageMembers(role: WorkspaceRole): boolean {
  switch (role) {
    case 'owner':
      return true;
    case 'editor':
    case 'viewer':
      return false;
    default: {
      const _exhaustive: never = role;
      throw new Error(`Unhandled role: ${_exhaustive as string}`);
    }
  }
}
