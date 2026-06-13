// Obsidian デイリーノート書き出し API
import { NextResponse, type NextRequest } from 'next/server';
import { getCurrentUser } from '@/features/auth/lib/getCurrentUser';
import { getMembership } from '@/features/workspaces/lib/getMembership';
import { SyncRequestSchema } from '@/features/obsidian/lib/schemas';
import {
  writeDailyNote,
  ObsidianConfigNotFoundError,
  VaultNotFoundError,
} from '@/features/obsidian/lib/writeDailyNote';

// 'yyyy-MM-dd' をサーバーのローカル日付(その日の 0 時)として解釈する。
// new Date('yyyy-MM-dd') は UTC 解釈で日付がずれ得るため、部品から組み立てる。
function parseLocalDate(value: string): Date {
  // SyncRequestSchema の regex で yyyy-MM-dd を保証済み。デフォルトは型を満たすための保険
  const [year = 0, month = 1, day = 1] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export async function POST(request: NextRequest) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const parsed = SyncRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid input', issues: parsed.error.issues },
      { status: 400 },
    );
  }
  const { workspaceId, date } = parsed.data;

  const membership = await getMembership(user.id, workspaceId);
  if (!membership) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

  // date 省略時はサーバーのローカル今日
  const targetDate = date ? parseLocalDate(date) : new Date();

  try {
    const result = await writeDailyNote({ userId: user.id, workspaceId, date: targetDate });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof ObsidianConfigNotFoundError) {
      return NextResponse.json(
        { error: 'CONFIG_NOT_FOUND', message: '先に Obsidian の設定を保存してください' },
        { status: 400 },
      );
    }
    if (err instanceof VaultNotFoundError) {
      return NextResponse.json(
        { error: 'VAULT_NOT_FOUND', message: 'Vault のパスが存在しません' },
        { status: 400 },
      );
    }
    // 権限エラー等のファイル書き込み失敗
    const code = (err as NodeJS.ErrnoException).code;
    const message =
      code === 'EACCES' ? '書き込み権限がありません' : 'デイリーノートの書き込みに失敗しました';
    console.error('[obsidian/sync] write failed:', err);
    return NextResponse.json({ error: 'WRITE_FAILED', message }, { status: 500 });
  }
}
