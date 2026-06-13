// Obsidian 連携の純粋関数群(fs / prisma に依存せず、単体テストできる単位)
import path from 'node:path';
import { format } from 'date-fns';
import matter from 'gray-matter';

// ミリ秒を時間(小数2桁に丸め)へ変換する
export function msToHours(ms: number): number {
  return Math.round((ms / 3_600_000) * 100) / 100;
}

export type ProjectTotal = {
  // 対応する Obsidian フロントマターのキー(null なら連携対象外)
  obsidianKey: string | null;
  totalMs: number;
};

// obsidianKey を持つエントリだけを集約し、「キー → 時間(小数)」のパッチを作る。
// 同じキーに複数プロジェクト/エントリが対応する場合は合算する。
export function buildFrontmatterPatch(entries: ProjectTotal[]): Record<string, number> {
  const msByKey = new Map<string, number>();
  for (const entry of entries) {
    if (!entry.obsidianKey) continue;
    msByKey.set(entry.obsidianKey, (msByKey.get(entry.obsidianKey) ?? 0) + entry.totalMs);
  }

  const patch: Record<string, number> = {};
  for (const [key, ms] of msByKey) {
    patch[key] = msToHours(ms);
  }
  return patch;
}

// 既存ノートの内容(無ければ null)にフロントマターのパッチをマージした文字列を返す。
// パッチ対象のキーだけ上書きし、対象外のフロントマターと本文はそのまま保持する。
export function mergeFrontmatter(content: string | null, patch: Record<string, number>): string {
  const parsed = content ? matter(content) : { data: {}, content: '' };
  const data = { ...parsed.data, ...patch };
  return matter.stringify(parsed.content, data);
}

// デイリーノートの絶対パスを組み立てる(vaultPath / folder / <日付>.md)
export function dailyNoteFilePath(
  vaultPath: string,
  folder: string,
  date: Date,
  dateFormat: string,
): string {
  const fileName = `${format(date, dateFormat)}.md`;
  return path.join(vaultPath, folder, fileName);
}
