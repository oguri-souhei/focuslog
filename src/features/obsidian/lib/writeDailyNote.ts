// Obsidian デイリーノートへの書き出し(集計 → ファイル書き込みのオーケストレーション)
// 実ロジックは frontmatter.ts の純粋関数に委譲し、ここは prisma / fs のグルーに徹する。
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { startOfDay, endOfDay } from 'date-fns';
import { prisma } from '@/shared/lib/prisma';
import {
  buildFrontmatterPatch,
  mergeFrontmatter,
  dailyNoteFilePath,
  expandTilde,
} from '@/features/obsidian/lib/frontmatter';

// 設定(ObsidianConfig)が未登録
export class ObsidianConfigNotFoundError extends Error {}
// Vault パスが存在しない/ディレクトリでない(誤入力した path のツリーを誤って作らないよう事前検証する)
export class VaultNotFoundError extends Error {}

export type WriteDailyNoteResult = {
  filePath: string;
  created: boolean;
  written: { key: string; hours: number }[];
};

export async function writeDailyNote(params: {
  userId: string;
  workspaceId: string;
  date: Date;
}): Promise<WriteDailyNoteResult> {
  const { userId, workspaceId, date } = params;

  const config = await prisma.obsidianConfig.findUnique({
    where: { userId_workspaceId: { userId, workspaceId } },
  });
  if (!config) throw new ObsidianConfigNotFoundError('Obsidian の設定が見つかりません');

  // 設定の vaultPath が "~/..." なら実パスへ展開する(fs は ~ を展開しない)
  const vaultPath = expandTilde(config.vaultPath, os.homedir());

  // サーバーのローカル時刻で「1日」を区切る
  const entries = await prisma.timeEntry.findMany({
    where: {
      userId,
      workspaceId,
      startedAt: { gte: startOfDay(date), lte: endOfDay(date) },
    },
    select: { totalMs: true, project: { select: { obsidianKey: true } } },
  });

  const patch = buildFrontmatterPatch(
    entries.map((entry) => ({
      obsidianKey: entry.project?.obsidianKey ?? null,
      totalMs: entry.totalMs,
    })),
  );
  const written = Object.entries(patch).map(([key, hours]) => ({ key, hours }));

  const filePath = dailyNoteFilePath(vaultPath, config.dailyNoteFolder, date, config.dateFormat);

  // 連携対象の実績が無ければファイルには一切触れない
  if (written.length === 0) {
    return { filePath, created: false, written };
  }

  // Vault ルートの存在を確認(無ければ mkdir で誤ったツリーを作らずエラーにする)
  const vaultStat = await stat(vaultPath).catch(() => null);
  if (!vaultStat || !vaultStat.isDirectory()) {
    throw new VaultNotFoundError('Vault のパスが存在しません');
  }

  const existing = await readFile(filePath, 'utf8').catch((err: NodeJS.ErrnoException) => {
    if (err.code === 'ENOENT') return null; // 未作成 → 新規扱い
    throw err;
  });

  const merged = mergeFrontmatter(existing, patch);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, merged, 'utf8');

  return { filePath, created: existing === null, written };
}
