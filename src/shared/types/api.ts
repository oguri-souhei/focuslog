// API レスポンスの共通型
export type WorkspaceRole = 'owner' | 'editor' | 'viewer';
export type SystemRole = 'user' | 'admin';

export type ApiError = {
  error: string;
  issues?: unknown;
};

// TODO: 必要に応じて型を追加(Project, TimeEntry, Tag 等は Prisma 型を再利用してもよい)
