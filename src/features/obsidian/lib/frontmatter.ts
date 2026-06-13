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

// Moment(Obsidian)形式の日付トークンを date-fns トークンへ変換する対応表。
// Obsidian のデイリーノート書式は Moment 構文だが、本実装は date-fns で整形するため、
// 食い違うトークンだけを置き換える(yyyy/MM/dd など date-fns と同じものは素通し)。
const MOMENT_TO_DATE_FNS: Record<string, string> = {
  YYYY: 'yyyy',
  YY: 'yy',
  dddd: 'EEEE',
  ddd: 'EEE',
  Do: 'do',
  DD: 'dd',
  D: 'd',
};
// 長いトークンを優先してマッチさせる(YYYY を YY より先に、DD/Do を D より先に)
const MOMENT_TOKEN = /YYYY|YY|dddd|ddd|Do|DD|D/g;

// Obsidian/Moment 形式の日付書式を date-fns 形式へ変換する。
// 対応トークン: YYYY/YY(年)・MM/M(月, 両者共通)・DD/D/Do(日)・dddd/ddd(曜日)。
// 未対応のトークンはそのまま渡すため、解釈不能なら date-fns 側で例外になる。
export function momentToDateFns(dateFormat: string): string {
  return dateFormat.replace(MOMENT_TOKEN, (token) => MOMENT_TO_DATE_FNS[token] ?? token);
}

// 先頭の "~" / "~/" をホームディレクトリへ展開する(Node の fs は ~ を展開しない)。
// home は呼び出し側が os.homedir() などで与える(この関数自体は純粋)。
export function expandTilde(filePath: string, home: string): string {
  if (filePath === '~') return home;
  if (filePath.startsWith('~/')) return path.join(home, filePath.slice(2));
  return filePath;
}

// デイリーノートの絶対パスを組み立てる(vaultPath / folder / <日付>.md)
export function dailyNoteFilePath(
  vaultPath: string,
  folder: string,
  date: Date,
  dateFormat: string,
): string {
  const fileName = `${format(date, momentToDateFns(dateFormat))}.md`;
  return path.join(vaultPath, folder, fileName);
}
