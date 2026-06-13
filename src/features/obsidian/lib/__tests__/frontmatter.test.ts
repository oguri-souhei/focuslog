import { describe, it, expect } from 'vitest';
import matter from 'gray-matter';
import {
  msToHours,
  buildFrontmatterPatch,
  mergeFrontmatter,
  dailyNoteFilePath,
} from '@/features/obsidian/lib/frontmatter';

describe('msToHours', () => {
  it('1時間ぶんのミリ秒を 1 に変換する', () => {
    expect(msToHours(3_600_000)).toBe(1);
  });

  it('30分を 0.5 に変換する', () => {
    expect(msToHours(1_800_000)).toBe(0.5);
  });

  it('8時間30分を 8.5 に変換する', () => {
    expect(msToHours(30_600_000)).toBe(8.5);
  });

  it('小数2桁に丸める', () => {
    // 1_234_567 / 3_600_000 = 0.342935... → 0.34
    expect(msToHours(1_234_567)).toBe(0.34);
  });

  it('0ms は 0', () => {
    expect(msToHours(0)).toBe(0);
  });
});

describe('buildFrontmatterPatch', () => {
  it('obsidianKey ごとに時間(小数)へ集約する', () => {
    const patch = buildFrontmatterPatch([
      { obsidianKey: '仕事時間', totalMs: 28_800_000 }, // 8h
      { obsidianKey: '勉強時間', totalMs: 7_200_000 }, // 2h
    ]);
    expect(patch).toEqual({ 仕事時間: 8, 勉強時間: 2 });
  });

  it('obsidianKey が null のエントリは無視する', () => {
    const patch = buildFrontmatterPatch([
      { obsidianKey: null, totalMs: 3_600_000 },
      { obsidianKey: '仕事時間', totalMs: 3_600_000 },
    ]);
    expect(patch).toEqual({ 仕事時間: 1 });
  });

  it('同じキーに対応する複数エントリは合算する', () => {
    const patch = buildFrontmatterPatch([
      { obsidianKey: '仕事時間', totalMs: 1_800_000 },
      { obsidianKey: '仕事時間', totalMs: 1_800_000 },
    ]);
    expect(patch).toEqual({ 仕事時間: 1 });
  });

  it('エントリが空なら空オブジェクト', () => {
    expect(buildFrontmatterPatch([])).toEqual({});
  });
});

describe('mergeFrontmatter', () => {
  it('既存ノートが無ければフロントマターだけの内容を作る', () => {
    const result = mergeFrontmatter(null, { 仕事時間: 8 });
    const parsed = matter(result);
    expect(parsed.data).toEqual({ 仕事時間: 8 });
  });

  it('既存のフロントマターと本文を保持し、対象キーだけ更新する', () => {
    const existing = matter.stringify('# 今日のメモ\n\n本文です。', {
      気分: 'good',
      仕事時間: 3,
    });
    const result = mergeFrontmatter(existing, { 仕事時間: 8 });
    const parsed = matter(result);
    // 対象キーは上書き、対象外のキーは保持
    expect(parsed.data).toEqual({ 気分: 'good', 仕事時間: 8 });
    // 本文は保持される
    expect(parsed.content).toContain('# 今日のメモ');
    expect(parsed.content).toContain('本文です。');
  });

  it('フロントマターを持たない既存ノートでも本文を保持してフロントマターを付与する', () => {
    const result = mergeFrontmatter('本文だけのノート', { 仕事時間: 2 });
    const parsed = matter(result);
    expect(parsed.data).toEqual({ 仕事時間: 2 });
    expect(parsed.content).toContain('本文だけのノート');
  });
});

describe('dailyNoteFilePath', () => {
  it('フォルダ未指定なら Vault 直下に <日付>.md を作る', () => {
    const date = new Date(2026, 5, 13); // 2026-06-13(ローカル)
    expect(dailyNoteFilePath('/vault', '', date, 'yyyy-MM-dd')).toBe('/vault/2026-06-13.md');
  });

  it('フォルダ指定時はその配下に置く', () => {
    const date = new Date(2026, 5, 13);
    expect(dailyNoteFilePath('/vault', 'Daily', date, 'yyyy-MM-dd')).toBe(
      '/vault/Daily/2026-06-13.md',
    );
  });

  it('日付書式に従ってファイル名を作る', () => {
    const date = new Date(2026, 5, 13);
    expect(dailyNoteFilePath('/vault', '', date, 'yyyy/MM/dd')).toBe('/vault/2026/06/13.md');
  });
});
